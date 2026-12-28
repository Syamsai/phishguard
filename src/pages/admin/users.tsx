import { useState } from 'react';
import { useAdminUsers, useUpdateUser } from '@/hooks/queries';
import { LoadingSpinner } from '@/components/shared/loading-spinner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Select } from '@/components/ui/select';
import { formatDate } from '@/lib/utils';
import type { User } from '@/types';

export default function UserManagementPage() {
  const { data: users, isLoading } = useAdminUsers();
  const updateUser = useUpdateUser();
  const [editing, setEditing] = useState<User | null>(null);
  const [editRole, setEditRole] = useState('USER');
  const [editApproved, setEditApproved] = useState(true);

  const openEdit = (user: User) => {
    setEditing(user);
    setEditRole(user.role);
    setEditApproved(user.isApproved);
  };

  const handleSave = () => {
    if (!editing) return;
    updateUser.mutate(
      { id: editing.id, role: editRole as 'USER' | 'ADMIN', isApproved: editApproved },
      { onSuccess: () => setEditing(null) },
    );
  };

  if (isLoading) return <LoadingSpinner text="Loading users..." />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">User Management</h1>
        <p className="text-muted-foreground">Manage user accounts, roles, and approvals</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">All Users ({users?.length ?? 0})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-xs text-muted-foreground">
                  <th className="p-3">Name</th>
                  <th className="p-3">Email</th>
                  <th className="p-3">Department</th>
                  <th className="p-3">Role</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Joined</th>
                  <th className="p-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users?.map((user) => (
                  <tr key={user.id} className="border-b transition-colors hover:bg-accent/50">
                    <td className="p-3 font-medium">{user.name}</td>
                    <td className="p-3 font-mono text-xs">{user.email}</td>
                    <td className="p-3">{user.department ?? '—'}</td>
                    <td className="p-3">
                      <Badge variant={user.role === 'ADMIN' ? 'default' : 'secondary'}>{user.role}</Badge>
                    </td>
                    <td className="p-3">
                      <Badge variant={user.isApproved ? 'safe' : 'destructive'}>
                        {user.isApproved ? 'Approved' : 'Pending'}
                      </Badge>
                    </td>
                    <td className="p-3 text-xs text-muted-foreground">{formatDate(user.createdAt)}</td>
                    <td className="p-3">
                      <Button variant="outline" size="sm" onClick={() => openEdit(user)}>
                        Edit
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Edit dialog */}
      <Dialog open={!!editing} onClose={() => setEditing(null)}>
        <DialogHeader>
          <DialogTitle>Edit User: {editing?.name}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Role</label>
            <Select
              value={editRole}
              onChange={(e) => setEditRole(e.target.value)}
              options={[
                { value: 'USER', label: 'User' },
                { value: 'ADMIN', label: 'Admin' },
              ]}
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Approval</label>
            <Select
              value={editApproved ? 'true' : 'false'}
              onChange={(e) => setEditApproved(e.target.value === 'true')}
              options={[
                { value: 'true', label: 'Approved' },
                { value: 'false', label: 'Pending' },
              ]}
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setEditing(null)}>Cancel</Button>
          <Button onClick={handleSave} isLoading={updateUser.isPending}>Save</Button>
        </DialogFooter>
      </Dialog>
    </div>
  );
}
