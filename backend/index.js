const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const multer = require('multer');
const compression = require('compression');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const { isKnownRoute } = require('./lib/knownRoutes');
const Portfolio = require('./models/Portfolio');
const Gallery = require('./models/Gallery');
const Job = require('./models/Job');

// Load env vars
dotenv.config();

// Connect to database
connectDB();

const app = express();

app.set('trust proxy', 1); // Trust the first proxy (e.g. Nginx, Heroku, Cloudflare)

// Set security headers
app.use(helmet({
  contentSecurityPolicy: false, // Disable for now to avoid breaking Vite/Cloudinary
  crossOriginEmbedderPolicy: false,
}));

// Rate limiting to prevent DoS attacks and maintain uptime
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 1000, // Increased limit to avoid blocking uptime monitors
  skip: (req) => req.path === '/api/health' || req.path === '/health',
  handler: (req, res, next, options) => {
    console.warn(`Rate limit exceeded for IP: ${req.ip} on path: ${req.path}`);
    res.status(options.statusCode).json(options.message);
  },
  message: {
    success: false,
    message: 'Too many requests, please try again later'
  },
  validate: { trustProxy: false }, // Disable trust proxy validation to avoid startup errors
});

// Apply rate limiter to all API routes
app.use('/api/', limiter);

// Root health check (fastest response for uptime monitors)
app.get('/health', (req, res) => {
  res.status(200).send('OK');
});

// API health check
app.get('/api/health', (req, res) => {
  const dbStatus = mongoose.connection.readyState === 1 ? 'connected' : 'disconnected';
  
  if (dbStatus === 'disconnected') {
    return res.status(503).json({
      status: 'degraded',
      message: 'Database is disconnected',
      timestamp: new Date().toISOString(),
      database: dbStatus
    });
  }

  res.json({ 
    status: 'ok',
    message: 'Backend API is healthy',
    timestamp: new Date().toISOString(),
    database: dbStatus,
    uptime: process.uptime(),
    memory: process.memoryUsage()
  });
});

// Body parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Enable compression
app.use(compression());

// CORS Configuration
const corsOptions = {
  origin: [
    'http://localhost:8080',
    'http://localhost:8081',
    'https://www.speshway.com',
    'https://speshway.com',
    'http://localhost:3000',
    'http://127.0.0.1:8080',
    'http://127.0.0.1:8081',
    'http://127.0.0.1:3000',
    'http://localhost:5173',
    'http://127.0.0.1:5173',
    'http://localhost:4173',
    'http://127.0.0.1:4173'
  ],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'X-Require-Auth'],
  exposedHeaders: ['Content-Range', 'X-Content-Range']
};

// Enable CORS (handles preflight requests automatically)
app.use(cors(corsOptions));

// Canonical redirects
app.use((req, res, next) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') return next();

  const host = req.headers.host;
  if (!host) return next();

  try {
    const url = new URL(`${req.protocol}://${host}${req.originalUrl}`);
    const originalPath = url.pathname;

    // 1. Path-based redirects (Run in all environments)
    
    // Normalize trailing slashes (Remove if present, except for root)
    if (url.pathname.length > 1 && url.pathname.endsWith('/')) {
      url.pathname = url.pathname.slice(0, -1);
    }

    if (url.pathname === '/gallery' || url.pathname === '/gallery/') {
      url.pathname = '/blog';
    } else if (url.pathname.startsWith('/gallery/')) {
      url.pathname = `/blog/${url.pathname.slice('/gallery/'.length)}`;
    } else if (url.pathname === '/portfolio' || url.pathname === '/clients') {
      // Legacy pre-rebuild URLs still receiving external links/crawl history
      // (confirmed via GSC: /portfolio shows as "Crawled - currently not
      // indexed" because it previously 404'd with no redirect target).
      url.pathname = '/projects';
    } else if (url.pathname.endsWith('.php')) {
      // Redirect .php pages to their modern equivalents
      if (url.pathname === '/index.php') {
        url.pathname = '/';
      } else if (url.pathname === '/services.php') {
        url.pathname = '/services';
      } else if (url.pathname === '/about.php') {
        url.pathname = '/about';
      } else if (url.pathname === '/contact.php') {
        url.pathname = '/contact';
      } else if (url.pathname === '/career.php' || url.pathname === '/careers.php' || url.pathname === '/jobs.php') {
        url.pathname = '/career';
      } else if (url.pathname === '/portfolio.php' || url.pathname === '/projects.php' || url.pathname === '/clients.php') {
        url.pathname = '/projects';
      } else if (url.pathname === '/team.php') {
        url.pathname = '/team';
      } else if (url.pathname === '/blog.php' || url.pathname === '/gallery.php') {
        url.pathname = '/blog';
      } else if (url.pathname === '/faq.php') {
        url.pathname = '/faq';
      } else if (url.pathname === '/privacy.php' || url.pathname === '/privacy-policy.php') {
        url.pathname = '/privacy-policy';
      } else if (url.pathname === '/terms.php' || url.pathname === '/terms-of-service.php') {
        url.pathname = '/terms-of-service';
      } else {
        // Fallback: strip .php and try to find a matching route
        url.pathname = url.pathname.replace(/\.php$/, '');
      }
    }

    // 2. Protocol and Host redirects (Production only)
    if (process.env.NODE_ENV === 'production') {
      const originalHost = host.toLowerCase();
      const canonicalHost = originalHost.startsWith('www.') ? originalHost.slice(4) : originalHost;
      
      if (url.protocol !== 'https:' || url.host !== canonicalHost) {
        url.protocol = 'https:';
        url.host = canonicalHost;
      }
    }

    const current = `${req.protocol}://${host}${req.originalUrl}`;
    const target = url.toString();

    if (target !== current) {
      console.log(`Redirecting: ${current} -> ${target}`);
      return res.redirect(301, target);
    }
  } catch (err) {
    console.error('Error in canonical redirect:', err);
  }

  next();
});

// Routes - Place dynamic routes before static files if they should take precedence
app.use('/', require('./routes/sitemap'));

// Canonicalize legacy /<section>/<mongoId> links (portfolios, gallery/blog
// posts, jobs) to the SEO-friendly /<section>/<slug> URL once a slug exists,
// so old shared/indexed links still resolve but consolidate onto one
// canonical URL.
function redirectLegacyIdToSlug(basePath, Model) {
  return async (req, res, next) => {
    try {
      const doc = await Model.findById(req.params[0]).select('slug').lean();
      if (doc && doc.slug) {
        return res.redirect(301, `${basePath}/${doc.slug}`);
      }
    } catch (err) {
      console.error(`Error resolving legacy ${basePath} id redirect:`, err);
    }
    next();
  };
}

app.get(/^\/projects\/([0-9a-fA-F]{24})$/, redirectLegacyIdToSlug('/projects', Portfolio));
app.get(/^\/blog\/([0-9a-fA-F]{24})$/, redirectLegacyIdToSlug('/blog', Gallery));
app.get(/^\/career\/([0-9a-fA-F]{24})$/, redirectLegacyIdToSlug('/career', Job));

// Serve static files from uploads directory with caching
app.use('/uploads', express.static(path.join(__dirname, 'uploads'), {
  maxAge: '1y',
  immutable: true
}));

// Serve frontend static files
const frontendPath = path.join(__dirname, '../frontend/dist');

// Serve static files with efficient caching strategy
app.use(express.static(frontendPath, {
  maxAge: '1y',
  setHeaders: (res, filePath) => {
      // Normalize path for consistent checking (works on Windows/Linux)
      const normalizedPath = filePath.replace(/\\/g, '/').toLowerCase();
      
      // 1. NEVER cache HTML files
      if (normalizedPath.endsWith('.html')) {
        res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
        res.setHeader('Pragma', 'no-cache');
        res.setHeader('Expires', '0');
      } 
      // 2. Cache hashed assets (JS/CSS in /assets/) and fonts
      // Vite adds hashes like index-B0SagDFc.css, these are safe to cache forever
      else if (
        normalizedPath.includes('/assets/') || 
        normalizedPath.includes('/fonts/') ||
        normalizedPath.match(/-[a-z0-9]{8,}\.(js|css|woff2|woff|ttf)$/i)
      ) {
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      }
      // 3. Cache static images in the root dist folder or anywhere else
      else if (normalizedPath.match(/\.(jpg|jpeg|png|gif|svg|ico|webp|avif)$/i)) {
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      }
      // 4. Everything else (robots.txt, sitemap.xml)
      else {
        res.setHeader('Cache-Control', 'public, max-age=86400');
      }
    }
}));

// API Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/contact', require('./routes/contact'));
app.use('/api/services', require('./routes/services'));
app.use('/api/portfolios', require('./routes/portfolios'));
app.use('/api/team', require('./routes/team'));
app.use('/api/gallery', require('./routes/gallery'));
app.use('/api/clients', require('./routes/clients'));
app.use('/api/sentences', require('./routes/sentences'));
app.use('/api/home-banners', require('./routes/homeBanners'));
app.use('/api/settings', require('./routes/settings'));
app.use('/api/jobs', require('./routes/jobs'));
app.use('/api/reviews', require('./routes/reviews'));
app.use('/api/testimonials', require('./routes/testimonials'));
app.use('/api/company', require('./routes/company'));

// Handle SPA fallback - serve index.html for any unknown routes
app.get(/(.*)/, (req, res) => {
  // If request is for API, don't serve index.html
  if (req.path.startsWith('/api')) {
    return res.status(404).json({
      success: false,
      message: 'API route not found'
    });
  }

  const indexFile = path.join(__dirname, '../frontend/dist/index.html');

  // Prerendered per-route shell (see scripts/prerenderMeta.js) — carries the
  // real title/description/canonical in the raw HTML for known static
  // routes, instead of every route serving the identical generic shell.
  // Falls back to the generic index.html if the route wasn't prerendered
  // (dynamic routes, keyword pages, or a build that hasn't run the
  // prerender step yet).
  const prerenderedFileName = `${req.path.replace(/^\//, '').replace(/\//g, '__')}.html`;
  const prerenderedFile = path.join(__dirname, '../frontend/dist/__prerendered__', prerenderedFileName);
  const fileToServe = req.path !== '/' && fs.existsSync(prerenderedFile) ? prerenderedFile : indexFile;

  // Set headers for SPA fallback too
  res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');

  // Admin routes are real client-side pages but not part of the public
  // route list (and are already blocked via robots.txt), so treat them
  // as known here too.
  const isAdminRoute = req.path === '/admin' || req.path.startsWith('/admin/');

  if (!isAdminRoute && !isKnownRoute(req.path)) {
    return res.status(404).sendFile(indexFile);
  }

  res.sendFile(fileToServe);
});

// Error handling middleware
app.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        message: 'File size too large. Maximum size is 5MB'
      });
    }
  }
  
  if (error.message && error.message.includes('Only PDF, DOC, and DOCX files')) {
    return res.status(400).json({
      success: false,
      message: error.message
    });
  }
  
  res.status(500).json({
    success: false,
    message: 'Internal server error',
    error: error.message
  });
});

const PORT = process.env.PORT || 5001;

const server = app.listen(PORT, console.log(`Server running on port ${PORT}`));

// Handle unhandled promise rejections to prevent process crash
process.on('unhandledRejection', (err, promise) => {
  console.error(`Error: ${err.message}`);
  // Close server & exit process if it's a critical error
  // But in production, we might want to just log it and keep running
  // server.close(() => process.exit(1));
});

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
  console.error(`Uncaught Exception: ${err.message}`);
  // server.close(() => process.exit(1));
});
