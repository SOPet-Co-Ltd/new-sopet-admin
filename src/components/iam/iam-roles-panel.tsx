'use client';

import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardBody, CardHeader } from '@/components/ui/card';
import { ConfirmDeleteButton } from '@/components/ui/confirm-delete-button';
import { IamRoleEditor } from '@/components/iam/iam-role-editor';
import { getErrorMessage } from '@/lib/api/errors';
import type { IamRole, PermissionCatalog } from '@/lib/api/iam';

type IamRolesPanelProps = {
  roles: IamRole[];
  catalog: PermissionCatalog | undefined;
  canManage: boolean;
  description?: string;
  isLoading?: boolean;
  loadError?: unknown;
  onRetryLoad?: () => void;
  isCatalogLoading?: boolean;
  catalogError?: unknown;
  onRetryCatalog?: () => void;
  onCreate: (input: { name: string; permissionIds: string[] }) => Promise<unknown>;
  onUpdate: (roleId: string, input: { name: string; permissionIds: string[] }) => Promise<unknown>;
  onDelete: (roleId: string) => Promise<unknown>;
  onResetPreset: (roleId: string) => Promise<unknown>;
  isSaving?: boolean;
};

export function IamRolesPanel({
  roles,
  catalog,
  canManage,
  description,
  isLoading,
  loadError,
  onRetryLoad,
  isCatalogLoading,
  catalogError,
  onRetryCatalog,
  onCreate,
  onUpdate,
  onDelete,
  onResetPreset,
  isSaving,
}: IamRolesPanelProps) {
  const [mode, setMode] = useState<'list' | 'create' | 'edit'>('list');
  const [editing, setEditing] = useState<IamRole | undefined>();
  const [saveError, setSaveError] = useState<string | null>(null);
  const [listError, setListError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [resettingRoleId, setResettingRoleId] = useState<string | null>(null);
  const [deletingRoleId, setDeletingRoleId] = useState<string | null>(null);

  const editorSaving = Boolean(isSaving) || submitting;
  const listBusy = Boolean(isSaving) || resettingRoleId !== null || deletingRoleId !== null;

  const openCreate = () => {
    setSaveError(null);
    setListError(null);
    setEditing(undefined);
    setMode('create');
  };

  const openEdit = (role: IamRole) => {
    setSaveError(null);
    setListError(null);
    setEditing(role);
    setMode('edit');
  };

  const closeEditor = () => {
    setSaveError(null);
    setListError(null);
    setMode('list');
    setEditing(undefined);
  };

  const handleSave = async (input: { name: string; permissionIds: string[] }) => {
    setSaveError(null);
    setSubmitting(true);
    try {
      if (mode === 'create') {
        await onCreate(input);
      } else if (editing) {
        await onUpdate(editing.id, input);
      }
      setMode('list');
      setEditing(undefined);
    } catch (err) {
      setSaveError(getErrorMessage(err, 'บันทึกบทบาทไม่สำเร็จ'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetPreset = async (roleId: string) => {
    setListError(null);
    setResettingRoleId(roleId);
    try {
      await onResetPreset(roleId);
    } catch (err) {
      setListError(getErrorMessage(err, 'รีเซ็ตบทบาทไม่สำเร็จ'));
    } finally {
      setResettingRoleId(null);
    }
  };

  if (mode !== 'list') {
    return (
      <Card>
        <CardHeader>
          <h2 className="font-display font-medium text-balance text-ink">
            {mode === 'create' ? 'สร้างบทบาท' : 'แก้ไขบทบาท'}
          </h2>
        </CardHeader>
        <CardBody>
          <IamRoleEditor
            key={mode === 'edit' ? editing?.id : 'create'}
            catalog={catalog}
            initialRole={mode === 'edit' ? editing : undefined}
            isSaving={editorSaving}
            error={saveError}
            isCatalogLoading={isCatalogLoading}
            catalogError={catalogError}
            onRetryCatalog={onRetryCatalog}
            onCancel={closeEditor}
            onSave={handleSave}
          />
        </CardBody>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between gap-2">
        <div className="space-y-1">
          <h2 className="font-display font-medium text-balance text-ink">บทบาทและสิทธิ์</h2>
          {description ? (
            <p className="text-sm text-pretty text-muted-foreground">{description}</p>
          ) : null}
        </div>
        {canManage ? (
          <Button type="button" size="sm" onClick={openCreate}>
            สร้างบทบาท
          </Button>
        ) : null}
      </CardHeader>
      <CardBody>
        {listError ? (
          <p role="alert" className="mb-3 text-sm text-danger">
            {listError}
          </p>
        ) : null}
        {isLoading ? (
          <p className="text-sm text-muted-foreground">กำลังโหลด...</p>
        ) : loadError ? (
          <div
            role="alert"
            className="space-y-2 rounded-lg bg-danger-bg px-4 py-3 text-sm text-danger"
          >
            <p>{getErrorMessage(loadError, 'โหลดรายการบทบาทไม่สำเร็จ')}</p>
            {onRetryLoad ? (
              <Button type="button" variant="outline" size="sm" onClick={onRetryLoad}>
                ลองใหม่
              </Button>
            ) : null}
          </div>
        ) : roles.length === 0 ? (
          <div className="space-y-3 py-4 text-sm text-muted-foreground">
            <p>ยังไม่มีบทบาทที่กำหนดไว้</p>
            {canManage ? (
              <Button type="button" variant="outline" size="sm" onClick={openCreate}>
                สร้างบทบาท
              </Button>
            ) : null}
          </div>
        ) : (
          <ul className="divide-y divide-border">
            {roles.map((role) => (
              <li
                key={role.id}
                className="flex flex-col gap-2 py-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-medium text-ink">{role.name}</p>
                    <Badge
                      className={
                        role.isPreset
                          ? 'border border-border bg-surface text-muted-foreground'
                          : 'border-0 bg-brand-tint text-brand'
                      }
                    >
                      {role.isPreset ? 'ค่าเริ่มต้น' : 'กำหนดเอง'}
                    </Badge>
                  </div>
                  <p className="text-xs tabular-nums text-muted-foreground">
                    {role.permissionIds.length} สิทธิ์
                  </p>
                </div>
                {canManage ? (
                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={listBusy}
                      onClick={() => openEdit(role)}
                    >
                      แก้ไข
                    </Button>
                    {role.isPreset ? (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={listBusy}
                        aria-busy={resettingRoleId === role.id}
                        onClick={() => void handleResetPreset(role.id)}
                      >
                        {resettingRoleId === role.id ? 'กำลังรีเซ็ต...' : 'รีเซ็ต'}
                      </Button>
                    ) : (
                      <ConfirmDeleteButton
                        size="sm"
                        title="ลบบทบาท"
                        confirmLabel="ลบบทบาทนี้"
                        description="สมาชิกที่ใช้บทบาทนี้อาจสูญเสียสิทธิ์การเข้าถึง"
                        disabled={listBusy}
                        isDeleting={deletingRoleId === role.id}
                        onConfirm={async () => {
                          setListError(null);
                          setDeletingRoleId(role.id);
                          try {
                            await onDelete(role.id);
                          } finally {
                            setDeletingRoleId(null);
                          }
                        }}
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
