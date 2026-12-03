import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import api, { getBaseUrl } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import AdminLayout from '@/components/admin/AdminLayout';
import { Mail, Send, MessageSquare, Trash2, FileText, Paperclip, X } from 'lucide-react';
import { Helmet } from 'react-helmet-async';

// Estimate submissions store the client's notes before the auto-generated summary.
const PROJECT_SPLIT = "\n\nProject:";

const Submissions = () => {
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [replyDialogOpen, setReplyDialogOpen] = useState<string | null>(null);
  const [replyMessage, setReplyMessage] = useState('');
  const [replyFile, setReplyFile] = useState<File | null>(null);
  const [replyFileError, setReplyFileError] = useState('');
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const { data, isLoading, error } = useQuery({
    queryKey: ['submissions', statusFilter, typeFilter],
    queryFn: async () => {
      try {
        const response = await api.get('/contact/submissions');
        const responseData = response.data;
        // Handle different response structures
        if (responseData.success && responseData.data) {
          return responseData.data;
        }
        if (Array.isArray(responseData)) {
          return responseData;
        }
        if (responseData.data && Array.isArray(responseData.data)) {
          return responseData.data;
        }
        return [];
      } catch (err: any) {
        console.error('Error fetching submissions:', err);
        throw err;
      }
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      api.put(`/contact/submission/${id}/status`, { status }),
    onSuccess: (response, variables) => {
      // Optimistically update the cache
      queryClient.setQueryData(['submissions', statusFilter, typeFilter], (old: any) => {
        if (!old) return old;
        return old.map((submission: any) => 
          submission._id === variables.id 
            ? { ...submission, status: variables.status }
            : submission
        );
      });
      // Invalidate to refresh
      queryClient.invalidateQueries({ queryKey: ['submissions'] });
      toast({
        title: 'Status updated successfully',
        description: 'The submission status has been updated.',
      });
    },
    onError: (error: any) => {
      toast({
        title: 'Error updating status',
        description: error.response?.data?.message || 'Failed to update the submission status.',
        variant: 'destructive',
      });
    },
  });

  const replyMutation = useMutation({
    mutationFn: ({ id, message, file }: { id: string; message: string; file?: File | null }) => {
      if (!file) return api.post(`/contact/submission/${id}/reply`, { message });
      const fd = new FormData();
      fd.append('message', message);
      fd.append('attachment', file);
      return api.post(`/contact/submission/${id}/reply`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
    },
    onSuccess: (response, variables) => {
      const updatedSubmission = response.data?.data || response.data;
      // Optimistically update the cache
      queryClient.setQueryData(['submissions', statusFilter, typeFilter], (old: any) => {
        if (!old) return old;
        return old.map((submission: any) => 
          submission._id === variables.id 
            ? updatedSubmission
            : submission
        );
      });
      // Invalidate to refresh
      queryClient.invalidateQueries({ queryKey: ['submissions'] });
      toast({
        title: response.data?.emailSent === false ? 'Reply saved, email not sent' : 'Reply sent successfully',
        description: response.data?.emailSent === false ? 'The reply was saved but the email failed. Check the mail settings and try again.' : `Emailed${variables.file ? ` with ${variables.file.name}` : ''} and saved.`,
        ...(response.data?.emailSent === false ? { variant: 'destructive' as const } : {}),
      });
      setReplyMessage('');
      setReplyFile(null);
      setReplyDialogOpen(null);
    },
    onError: (error: any) => {
      toast({
        title: 'Error sending reply',
        description: error.response?.data?.message || 'Failed to send reply.',
        variant: 'destructive',
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/contact/submission/${id}`),
    onSuccess: (_response, id) => {
      queryClient.setQueryData(['submissions', statusFilter, typeFilter], (old: any) => {
        if (!old) return old;
        return old.filter((submission: any) => submission._id !== id);
      });
      queryClient.invalidateQueries({ queryKey: ['submissions'] });
      toast({ title: 'Submission deleted successfully' });
    },
    onError: (error: any) => {
      toast({
        title: 'Error deleting submission',
        description: error.response?.data?.message || 'Failed to delete submission.',
        variant: 'destructive',
      });
    },
  });

  const handleDelete = (submissionId: string) => {
    if (confirm('Are you sure you want to delete this submission? This action cannot be undone.')) {
      deleteMutation.mutate(submissionId);
    }
  };

  const deleteAllMutation = useMutation({
    mutationFn: () => api.delete('/contact/submissions'),
    onSuccess: () => {
      queryClient.setQueryData(['submissions', statusFilter, typeFilter], []);
      queryClient.invalidateQueries({ queryKey: ['submissions'] });
      toast({ title: 'All submissions deleted successfully' });
    },
    onError: (error: any) => {
      toast({
        title: 'Error deleting submissions',
        description: error.response?.data?.message || 'Failed to delete submissions.',
        variant: 'destructive',
      });
    },
  });

  const handleDeleteAll = () => {
    if (!data || data.length === 0) return;
    if (confirm(`Are you sure you want to delete all ${data.length} submission(s)? This action cannot be undone.`)) {
      deleteAllMutation.mutate();
    }
  };

  const handleReply = (submissionId: string) => {
    if (!replyMessage.trim()) {
      toast({
        title: 'Validation Error',
        description: 'Please enter a reply message.',
        variant: 'destructive',
      });
      return;
    }
    replyMutation.mutate({ id: submissionId, message: replyMessage, file: replyFile });
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/admin/login');
    toast({
      title: "Logged out successfully",
      description: "You have been logged out.",
    });
  };

  const filteredData = data?.filter((submission: any) => {
    // Ensure status has a default value
    const status = submission.status || 'new';
    const type = submission.type || 'contact';
    
    if (statusFilter !== 'all' && status !== statusFilter) {
      return false;
    }
    if (typeFilter !== 'all' && type !== typeFilter) {
      return false;
    }
    return true;
  }) || [];

  const getStatusBadge = (status: string) => {
    const statusValue = status || 'new';
    switch (statusValue) {
      case 'new':
        return <Badge variant="default" className="bg-primary text-primary-foreground">New</Badge>;
      case 'read':
        return <Badge variant="secondary">Read</Badge>;
      case 'replied':
        return <Badge variant="outline">Replied</Badge>;
      default:
        return <Badge variant="secondary">{statusValue}</Badge>;
    }
  };

  const getTypeBadge = (type: string) => {
    switch (type) {
      case 'contact':
        return <Badge variant="default" className="bg-primary text-primary-foreground">Contact</Badge>;
      case 'resume':
        return <Badge variant="secondary">Resume</Badge>;
      case 'message':
        return <Badge variant="outline">Message</Badge>;
      case 'estimate':
        return <Badge className="bg-[hsl(var(--sky))] text-[hsl(var(--indigo))] hover:bg-[hsl(var(--sky))]">Estimate</Badge>;
      default:
        return <Badge variant="secondary">{type}</Badge>;
    }
  };

  if (isLoading) return (
    <AdminLayout title="Submissions" description="Manage contact form submissions and resumes">
      <div className="text-center py-16 text-muted-foreground">Loading...</div>
    </AdminLayout>
  );

  if (error) return (
    <AdminLayout title="Submissions" description="Manage contact form submissions and resumes">
      <div className="text-center py-16 text-destructive">Submissions couldn't load: {error.message}. Refresh to try again.</div>
    </AdminLayout>
  );

  return (
    <>
      <Helmet>
        <title>Admin – Submissions | Speshway Solutions</title>
        <meta name="robots" content="noindex,nofollow" />
        <link rel="canonical" href="https://www.speshway.com/admin/submissions" />
      </Helmet>
      <AdminLayout title="Submissions" description="Manage contact form submissions and resumes">
            <Card className="bg-card/50 backdrop-blur-sm border-border">
              <CardHeader>
                <CardTitle>Submissions</CardTitle>
                <CardDescription>View and manage all contact form submissions</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 mb-6">
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-full sm:w-[180px]">
                      <SelectValue placeholder="Filter by status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="new">New</SelectItem>
                      <SelectItem value="read">Read</SelectItem>
                      <SelectItem value="replied">Replied</SelectItem>
                    </SelectContent>
                  </Select>

                  <Select value={typeFilter} onValueChange={setTypeFilter}>
                    <SelectTrigger className="w-full sm:w-[180px]">
                      <SelectValue placeholder="Filter by type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Types</SelectItem>
                      <SelectItem value="contact">Contact</SelectItem>
                      <SelectItem value="resume">Resume</SelectItem>
                      <SelectItem value="message">Message</SelectItem>
                      <SelectItem value="estimate">Estimate</SelectItem>
                    </SelectContent>
                  </Select>

                  <Button
                    variant="destructive"
                    size="sm"
                    className="flex items-center gap-2 sm:ml-auto"
                    onClick={handleDeleteAll}
                    disabled={!data || data.length === 0 || deleteAllMutation.isPending}
                  >
                    <Trash2 size={14} />
                    Delete All
                  </Button>
                </div>

                <div className="space-y-4">
                  {filteredData.map((submission: any) => (
                    <Card key={submission._id} className="border-l-4 border-l-primary bg-card/30">
                      <CardHeader className="pb-3">
                        <div className="flex justify-between items-start">
                          <div>
                            <CardTitle className="text-lg">{submission.name}</CardTitle>
                            <CardDescription>{submission.email}</CardDescription>
                            {submission.phone && <p className="text-sm text-muted-foreground">{submission.phone}</p>}
                          </div>
                          <div className="flex gap-2">
                            {getTypeBadge(submission.type || 'contact')}
                            {getStatusBadge(submission.status || 'new')}
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-3">
                          {submission.subject && (
                            <div>
                              <h4 className="font-medium text-sm">Subject</h4>
                              <p className="text-sm">{submission.subject}</p>
                            </div>
                          )}
                          {submission.type === 'estimate' && submission.estimate && (
                            <div className="grid gap-3 rounded-xl border bg-[hsl(var(--sky-soft))] p-4 sm:grid-cols-3">
                              <div><h4 className="text-xs text-muted-foreground">Project</h4><p className="font-semibold">{submission.estimate.projectType || '—'}</p></div>
                              <div><h4 className="text-xs text-muted-foreground">Design</h4><p className="font-semibold">{submission.estimate.design || '—'}</p></div>
                              <div><h4 className="text-xs text-muted-foreground">Timeline shown</h4><p className="font-semibold">{submission.estimate.timeline || '—'}{submission.estimate.size ? ` · ${submission.estimate.size}` : ''}</p></div>
                              {(submission.estimate.features?.length > 0 || submission.estimate.customFeatures?.length > 0) && (
                                <div className="sm:col-span-3">
                                  <h4 className="mb-1.5 text-xs text-muted-foreground">Features</h4>
                                  <div className="flex flex-wrap gap-1.5">
                                    {submission.estimate.features?.map((x: string) => <span key={x} className="rounded-full border bg-white px-2.5 py-0.5 text-xs">{x}</span>)}
                                    {submission.estimate.customFeatures?.map((x: string) => <span key={x} className="rounded-full bg-[#111] px-2.5 py-0.5 text-xs text-white">{x} (custom)</span>)}
                                  </div>
                                </div>
                              )}
                            </div>
                          )}
                          <div>
                            <h4 className="font-medium text-sm">{submission.type === 'estimate' ? 'Notes from the client' : 'Message'}</h4>
                            <p className="text-sm text-muted-foreground whitespace-pre-wrap">{submission.type === 'estimate' ? submission.message.split(PROJECT_SPLIT)[0] : submission.message}</p>
                          </div>
                          {submission.resume && (
                            <div className="flex items-center gap-2">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                  const baseUrl = getBaseUrl();
                                  const urlField = submission.resume.url as string | undefined;
                                  const fileName = (submission.resume.filename as string | undefined) || undefined;
                                  const rawPath = (submission.resume.path as string | undefined) || undefined;
                                  let relativeUrl = '';
                                  if (urlField && typeof urlField === 'string') {
                                    relativeUrl = urlField;
                                  } else if (fileName && typeof fileName === 'string') {
                                    relativeUrl = `/uploads/${fileName}`;
                                  } else if (rawPath && typeof rawPath === 'string') {
                                    const parts = rawPath.split(/\\|\//);
                                    const last = parts[parts.length - 1];
                                    relativeUrl = `/uploads/${last}`;
                                  }
                                  const finalUrl = relativeUrl.startsWith('http') 
                                    ? relativeUrl 
                                    : `${baseUrl}${relativeUrl.startsWith('/') ? '' : '/'}${relativeUrl}`;
                                  window.open(finalUrl, '_blank');
                                }}
                              >
                                View Resume
                              </Button>
                              <span className="text-xs text-muted-foreground">
                                {submission.resume.originalName || submission.resume.filename || 'Resume'} 
                                {submission.resume.size && ` (${(submission.resume.size / 1024 / 1024).toFixed(2)} MB)`}
                              </span>
                            </div>
                          )}
                          {/* Replies Section */}
                          {submission.replies && submission.replies.length > 0 && (
                            <div className="mt-4 pt-4 border-t border-border">
                              <h4 className="font-medium text-sm mb-3 flex items-center gap-2">
                                <MessageSquare size={16} className="text-primary" />
                                Replies ({submission.replies.length})
                              </h4>
                              <div className="space-y-3">
                                {submission.replies.map((reply: any, index: number) => (
                                  <div key={index} className="bg-primary/5 border border-primary/20 rounded-lg p-3">
                                    <div className="flex justify-between items-start mb-2">
                                      <div>
                                        <p className="text-sm font-medium text-foreground">{reply.repliedBy}</p>
                                        <p className="text-xs text-muted-foreground">
                                          {reply.repliedAt ? new Date(reply.repliedAt).toLocaleString() : 'N/A'}
                                        </p>
                                      </div>
                                    </div>
                                    <p className="text-sm text-muted-foreground whitespace-pre-wrap">{reply.message}</p>
                                    {reply.attachmentName && <p className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-medium"><Paperclip className="h-3.5 w-3.5" aria-hidden="true" />{reply.attachmentName}</p>}
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          <div className="flex items-center gap-2 pt-2 flex-wrap">
                            <Select
                              value={submission.status || 'new'}
                              onValueChange={(newStatus) => updateStatusMutation.mutate({ id: submission._id, status: newStatus })}
                            >
                              <SelectTrigger className="w-[120px]">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="new">New</SelectItem>
                                <SelectItem value="read">Read</SelectItem>
                                <SelectItem value="replied">Replied</SelectItem>
                              </SelectContent>
                            </Select>
                            
                            <>
                              <Button 
                                variant="outline" 
                                size="sm"
                                className="flex items-center gap-2"
                                onClick={() => {
                                  setReplyDialogOpen(submission._id);
                                  setReplyMessage('');
                                }}
                              >
                                <Mail size={14} />
                                Reply
                              </Button>
                              <Dialog 
                                open={replyDialogOpen === submission._id} 
                                onOpenChange={(open) => {
                                  setReplyDialogOpen(open ? submission._id : null);
                                  if (!open) { setReplyMessage(''); setReplyFile(null); setReplyFileError(''); }
                                }}
                              >
                                <DialogContent className="max-w-2xl">
                                <DialogHeader>
                                  <DialogTitle>Reply to {submission.name}</DialogTitle>
                                  <DialogDescription>
                                    Send a reply to {submission.email}. The reply will be sent via email and saved.
                                  </DialogDescription>
                                </DialogHeader>
                                <div className="space-y-4 py-4">
                                  <div className="bg-muted/50 p-4 rounded-lg space-y-2">
                                    <div>
                                      <Label className="text-xs text-muted-foreground">Original Message</Label>
                                      <p className="text-sm mt-1">{submission.message}</p>
                                    </div>
                                    {submission.subject && (
                                      <div>
                                        <Label className="text-xs text-muted-foreground">Subject</Label>
                                        <p className="text-sm mt-1">{submission.subject}</p>
                                      </div>
                                    )}
                                  </div>
                                  
                                  <div>
                                    <Label htmlFor="reply-message">Your Reply</Label>
                                    <Textarea
                                      id="reply-message"
                                      placeholder="Type your reply here..."
                                      value={replyMessage}
                                      onChange={(e) => setReplyMessage(e.target.value)}
                                      className="min-h-[200px] mt-2"
                                      rows={8}
                                    />
                                  </div>

                                  <div>
                                    <Label htmlFor={`reply-file-${submission._id}`}>Attach PDF <span className="font-normal text-muted-foreground">(optional, up to 10 MB)</span></Label>
                                    {replyFile ? (
                                      <div className="mt-2 flex items-center gap-3 rounded-xl border bg-muted/40 p-3">
                                        <FileText className="h-5 w-5 shrink-0 text-red-600" aria-hidden="true" />
                                        <div className="min-w-0 flex-1">
                                          <p className="truncate text-sm font-medium">{replyFile.name}</p>
                                          <p className="text-xs text-muted-foreground">{(replyFile.size / 1024 / 1024).toFixed(2)} MB · sent to {submission.email}</p>
                                        </div>
                                        <Button type="button" variant="ghost" size="icon" aria-label="Remove attachment" onClick={() => setReplyFile(null)}><X className="h-4 w-4" /></Button>
                                      </div>
                                    ) : (
                                      <label htmlFor={`reply-file-${submission._id}`} className="mt-2 flex min-h-[64px] cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed text-sm text-muted-foreground transition-colors hover:bg-muted/40 focus-within:outline focus-within:outline-2 focus-within:outline-offset-2">
                                        <Paperclip className="h-4 w-4" aria-hidden="true" /> Choose a PDF (quote, proposal, invoice…)
                                        <input id={`reply-file-${submission._id}`} type="file" accept="application/pdf,.pdf" className="sr-only"
                                          onChange={(e) => {
                                            const file = e.target.files?.[0];
                                            e.target.value = '';
                                            if (!file) return;
                                            if (file.type !== 'application/pdf') { setReplyFileError('Only PDF files can be attached.'); return; }
                                            if (file.size > 10 * 1024 * 1024) { setReplyFileError('PDF must be 10 MB or smaller.'); return; }
                                            setReplyFileError(''); setReplyFile(file);
                                          }} />
                                      </label>
                                    )}
                                    {replyFileError && <p role="alert" className="mt-1.5 text-sm text-destructive">{replyFileError}</p>}
                                  </div>
                                  
                                  <div className="flex justify-end gap-2">
                                    <Button
                                      variant="outline"
                                      onClick={() => {
                                        setReplyDialogOpen(null);
                                        setReplyMessage('');
                                      }}
                                    >
                                      Cancel
                                    </Button>
                                    <Button
                                      onClick={() => handleReply(submission._id)}
                                      disabled={replyMutation.isPending || !replyMessage.trim()}
                                      className="flex items-center gap-2"
                                    >
                                      {replyMutation.isPending ? (
                                        <>
                                          <div className="w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
                                          Sending...
                                        </>
                                      ) : (
                                        <>
                                          <Send size={16} />
                                          Send Reply
                                        </>
                                      )}
                                    </Button>
                                  </div>
                                </div>
                              </DialogContent>
                            </Dialog>
                            </>

                            <Button
                              variant="destructive"
                              size="sm"
                              className="flex items-center gap-2"
                              onClick={() => handleDelete(submission._id)}
                              disabled={deleteMutation.isPending}
                            >
                              <Trash2 size={14} />
                              Delete
                            </Button>

                            <span className="text-xs text-muted-foreground">
                              {submission.createdAt ? new Date(submission.createdAt).toLocaleString() : 'N/A'}
                            </span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>

                {filteredData.length === 0 && (
                  <div className="text-center py-8">
                    <p className="text-muted-foreground">No submissions found</p>
                  </div>
                )}
              </CardContent>
            </Card>
      </AdminLayout>
    </>
  );
};

export default Submissions;
