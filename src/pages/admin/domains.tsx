import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Globe, Trash2, Plus } from 'lucide-react';
import { domainSchema, type DomainFormData } from '@/lib/validators';
import { useDomainList, useAddDomain, useDeleteDomain } from '@/hooks/queries';
import { LoadingSpinner } from '@/components/shared/loading-spinner';
import { EmptyState } from '@/components/shared/empty-state';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { formatDate } from '@/lib/utils';

export default function DomainListPage() {
  const { data: domains, isLoading } = useDomainList();
  const addDomain = useAddDomain();
  const deleteDomain = useDeleteDomain();
  const [showAdd, setShowAdd] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<DomainFormData>({
    resolver: zodResolver(domainSchema),
    defaultValues: { type: 'BLACKLIST' },
  });

  const onAdd = (data: DomainFormData) => {
    addDomain.mutate(data, {
      onSuccess: () => {
        setShowAdd(false);
        reset();
      },
    });
  };

  if (isLoading) return <LoadingSpinner text="Loading domain lists..." />;

  const whitelist = domains?.filter((d) => d.type === 'WHITELIST') ?? [];
  const blacklist = domains?.filter((d) => d.type === 'BLACKLIST') ?? [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Domain Lists</h1>
          <p className="text-muted-foreground">Manage whitelisted and blacklisted domains</p>
        </div>
        <Button onClick={() => setShowAdd(true)} className="gap-2">
          <Plus className="h-4 w-4" /> Add Domain
        </Button>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Whitelist */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Badge variant="safe">WHITELIST</Badge>
              ({whitelist.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {whitelist.length === 0 ? (
              <EmptyState icon={<Globe className="h-8 w-8" />} title="No whitelisted domains" />
            ) : (
              <div className="space-y-2">
                {whitelist.map((d) => (
                  <div key={d.id} className="flex items-center justify-between rounded-md border p-2">
                    <span className="font-mono text-sm">{d.domain}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground">{formatDate(d.createdAt)}</span>
                      <Button variant="ghost" size="icon" onClick={() => deleteDomain.mutate(d.id)}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Blacklist */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Badge variant="destructive">BLACKLIST</Badge>
              ({blacklist.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {blacklist.length === 0 ? (
              <EmptyState icon={<Globe className="h-8 w-8" />} title="No blacklisted domains" />
            ) : (
              <div className="space-y-2">
                {blacklist.map((d) => (
                  <div key={d.id} className="flex items-center justify-between rounded-md border p-2">
                    <span className="font-mono text-sm">{d.domain}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground">{formatDate(d.createdAt)}</span>
                      <Button variant="ghost" size="icon" onClick={() => deleteDomain.mutate(d.id)}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Add dialog */}
      <Dialog open={showAdd} onClose={() => setShowAdd(false)}>
        <DialogHeader>
          <DialogTitle>Add Domain</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onAdd)} className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Domain</label>
            <Input placeholder="example.com" error={errors.domain?.message} {...register('domain')} />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">List Type</label>
            <Select
              {...register('type')}
              options={[
                { value: 'WHITELIST', label: 'Whitelist' },
                { value: 'BLACKLIST', label: 'Blacklist' },
              ]}
            />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setShowAdd(false)}>Cancel</Button>
            <Button type="submit" isLoading={addDomain.isPending}>Add</Button>
          </DialogFooter>
        </form>
      </Dialog>
    </div>
  );
}
