'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardBody, CardHeader } from '@/components/ui/card';
import { ConfirmDeleteButton } from '@/components/ui/confirm-delete-button';
import { IamRoleEditor } from '@/components/iam/iam-role-editor';
import type { IamRole, PermissionCatalog } from '@/lib/api/iam';

type IamRolesPanelProps = {
  roles: IamRole[];
  catalog: PermissionCatalog | undefined;
  canManage: boolean;
  isLoading?: boolean;
  onCreate: (input: { name: string; permissionIds: string[] }) => void;
  onUpdate: (roleId: string, input: { name: string; permissionIds: string[] }) => void;
  onDelete: (roleId: string) => void;
  onResetPreset: (roleId: string) => void;
  isSaving?: boolean;
};

export function IamRolesPanel({
  roles,
  catalog,
  canManage,
  isLoading,
  onCreate,
  onUpdate,
  onDelete,
  onResetPreset,
  isSaving,
}: IamRolesPanelProps) {
  const [mode, setMode] = useState<'list' | 'create' | 'edit'>('list');
  const [editing, setEditing] = useState<IamRole | undefined>();

  if (mode !== 'list') {
    return (
      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold">
            {mode === 'create' ? 'สร้างบทบาท' : 'แก้ไขบทบาท'}
          </h2>
        </CardHeader>
        <CardBody>
          <IamRoleEditor
            key={mode === 'edit' ? editing?.id : 'create'}
            catalog={catalog}
            initialRole={mode === 'edit' ? editing : undefined}
            isSaving={isSaving}
            onCancel={() => {
              setMode('list');
              setEditing(undefined);
            }}
            onSave={(input) => {
              if (mode === 'create') {
                onCreate(input);
              } else if (editing) {
                onUpdate(editing.id, input);
              }
              setMode('list');
              setEditing(undefined);
            }}
          />
        </CardBody>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-2">
        <h2 className="text-lg font-semibold">บทบาทและสิทธิ์</h2>
        {canManage ? (
          <Button type="button" size="sm" onClick={() => setMode('create')}>
            สร้างบทบาท
          </Button>
        ) : null}
      </CardHeader>
      <CardBody>
        {isLoading ? (
          <p className="text-sm text-muted-foreground">กำลังโหลด...</p>
        ) : (
          <ul className="divide-y divide-border">
            {roles.map((role) => (
              <li
                key={role.id}
                className="flex flex-col gap-2 py-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="font-medium text-foreground">{role.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {role.isPreset ? 'ค่าเริ่มต้น' : 'กำหนดเอง'} · {role.permissionIds.length}{' '}
                    สิทธิ์
                  </p>
                </div>
                {canManage ? (
                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setEditing(role);
                        setMode('edit');
                      }}
                    >
                      แก้ไข
                    </Button>
                    {role.isPreset ? (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => onResetPreset(role.id)}
                      >
                        รีเซ็ต
                      </Button>
                    ) : (
                      <ConfirmDeleteButton
                        size="sm"
                        title="ลบบทบาท"
                        confirmLabel="ลบบทบาทนี้"
                        description="สมาชิกที่ใช้บทบาทนี้อาจสูญเสียสิทธิ์การเข้าถึง"
                        onConfirm={async () => onDelete(role.id)}
                      />
                    )}
                  </div>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </CardBody>
    </Card>
  );
}
