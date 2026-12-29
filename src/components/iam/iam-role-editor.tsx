'use client';

import { useMemo, useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { getErrorMessage } from '@/lib/api/errors';
import type { IamRole, PermissionCatalog } from '@/lib/api/iam';

type IamRoleEditorProps = {
  catalog: PermissionCatalog | undefined;
  initialRole?: IamRole;
  onSave: (input: { name: string; permissionIds: string[] }) => Promise<void> | void;
  onCancel: () => void;
  isSaving?: boolean;
  error?: string | null;
  isCatalogLoading?: boolean;
  catalogError?: unknown;
  onRetryCatalog?: () => void;
};

export function IamRoleEditor({
  catalog,
  initialRole,
  onSave,
  onCancel,
  isSaving,
  error,
  isCatalogLoading,
  catalogError,
  onRetryCatalog,
}: IamRoleEditorProps) {
  const [name, setName] = useState(initialRole?.name ?? '');
  const [selected, setSelected] = useState<Set<string>>(
    () => new Set(initialRole?.permissionIds ?? []),
  );

  const sections = useMemo(() => catalog?.sections ?? [], [catalog]);

  const allIds = useMemo(() => sections.flatMap((s) => s.permissions.map((p) => p.id)), [sections]);

  const selectedPermissionIds = useMemo(
    () => allIds.filter((id) => selected.has(id)),
    [allIds, selected],
  );

  const canSubmit =
    Boolean(name.trim()) &&
    selectedPermissionIds.length > 0 &&
    !isSaving &&
    !isCatalogLoading &&
    !catalogError;

  const toggle = (id: string, checked: boolean) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (checked) {
        next.add(id);
      } else {
        next.delete(id);
      }
      return next;
    });
  };

  const toggleSection = (ids: string[], checked: boolean) => {
    setSelected((prev) => {
      const next = new Set(prev);
      for (const id of ids) {
        if (checked) {
          next.add(id);
        } else {
          next.delete(id);
        }
      }
      return next;
    });
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!canSubmit) {
      return;
    }
    void onSave({
      name: name.trim(),
      permissionIds: selectedPermissionIds,
    });
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="role-name">ชื่อบทบาท</Label>
        <Input
          id="role-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="เช่น ผู้ช่วยจัดการออเดอร์"
          disabled={isSaving}
        />
      </div>

      {isCatalogLoading ? (
        <div className="space-y-3" aria-busy="true">
          <div className="h-20 animate-pulse rounded-lg bg-surface motion-reduce:animate-none" />
          <div className="h-20 animate-pulse rounded-lg bg-surface motion-reduce:animate-none" />
          <span className="sr-only">กำลังโหลดรายการสิทธิ์...</span>
        </div>
      ) : catalogError ? (
        <div
          role="alert"
          className="space-y-2 rounded-lg bg-danger-bg px-4 py-3 text-sm text-danger"
        >
          <p>{getErrorMessage(catalogError, 'โหลดรายการสิทธิ์ไม่สำเร็จ')}</p>
          {onRetryCatalog ? (
            <Button type="button" variant="outline" size="sm" onClick={onRetryCatalog}>
              ลองใหม่
            </Button>
          ) : null}
        </div>
      ) : (
        <div className="space-y-3">
          <p className="text-xs tabular-nums text-muted-foreground">
            เลือกแล้ว {selectedPermissionIds.length} / {allIds.length} สิทธิ์
          </p>
          <div className="divide-y divide-border rounded-lg border border-border px-4">
            {sections.map((section) => {
              const ids = section.permissions.map((p) => p.id);
              const allChecked = ids.length > 0 && ids.every((id) => selected.has(id));
              return (
                <div key={section.id} className="py-4">
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold text-ink">{section.labelTh}</h3>
                    <label className="flex cursor-pointer items-center gap-2 py-1.5 text-xs text-muted-foreground">
                      <input
                        type="checkbox"
                        className="size-4 rounded border-border accent-primary"
                        checked={allChecked}
                        disabled={isSaving || ids.length === 0}
                        onChange={(e) => toggleSection(ids, e.target.checked)}
                      />
                      เลือกทั้งหมด
                    </label>
                  </div>
                  <ul className="space-y-1">
                    {section.permissions.map((perm) => (
                      <li key={perm.id}>
                        <label
                          htmlFor={perm.id}
                          className="flex cursor-pointer items-start gap-2.5 py-1.5"
                        >
                          <input
                            type="checkbox"
                            id={perm.id}
                            className="mt-1 size-4 shrink-0 rounded border-border accent-primary"
                            checked={selected.has(perm.id)}
                            disabled={isSaving}
                            onChange={(e) => toggle(perm.id, e.target.checked)}
                          />
                          <span className="min-w-0">
                            <span className="block text-sm leading-relaxed text-ink">
                              {perm.labelTh}
                            </span>
                            {perm.descriptionTh ? (
                              <span className="block text-xs leading-relaxed text-muted-foreground">
                                {perm.descriptionTh}
                              </span>
                            ) : null}
                          </span>
                        </label>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {error ? (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      ) : null}

      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onCancel} disabled={isSaving}>
          ยกเลิก
        </Button>
        <Button type="submit" disabled={!canSubmit} aria-busy={isSaving}>
          {isSaving ? 'กำลังบันทึก...' : 'บันทึก'}
        </Button>
      </div>
    </form>
  );
}
