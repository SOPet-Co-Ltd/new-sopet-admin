'use client';

import { useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { IamRole, PermissionCatalog } from '@/lib/api/iam';

type IamRoleEditorProps = {
  catalog: PermissionCatalog | undefined;
  initialRole?: IamRole;
  onSave: (input: { name: string; permissionIds: string[] }) => void;
  onCancel: () => void;
  isSaving?: boolean;
};

export function IamRoleEditor({
  catalog,
  initialRole,
  onSave,
  onCancel,
  isSaving,
}: IamRoleEditorProps) {
  const [name, setName] = useState(initialRole?.name ?? '');
  const [selected, setSelected] = useState<Set<string>>(
    () => new Set(initialRole?.permissionIds ?? []),
  );

  const sections = useMemo(() => catalog?.sections ?? [], [catalog]);

  const allIds = useMemo(() => sections.flatMap((s) => s.permissions.map((p) => p.id)), [sections]);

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

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="role-name">ชื่อบทบาท</Label>
        <Input
          id="role-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="เช่น ผู้ช่วยจัดการออเดอร์"
        />
      </div>

      <div className="space-y-4">
        {sections.map((section) => {
          const ids = section.permissions.map((p) => p.id);
          const allChecked = ids.every((id) => selected.has(id));
          return (
            <div key={section.id} className="rounded-lg border border-border p-4">
              <div className="mb-3 flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-foreground">{section.labelTh}</h3>
                <label className="flex items-center gap-2 text-xs text-muted-foreground">
                  <input
                    type="checkbox"
                    className="size-4 rounded border-border"
                    checked={allChecked}
                    onChange={(e) => toggleSection(ids, e.target.checked)}
                  />
                  เลือกทั้งหมด
                </label>
              </div>
              <ul className="space-y-2">
                {section.permissions.map((perm) => (
                  <li key={perm.id} className="flex items-start gap-2">
                    <input
                      type="checkbox"
                      id={perm.id}
                      className="mt-0.5 size-4 rounded border-border"
                      checked={selected.has(perm.id)}
                      onChange={(e) => toggle(perm.id, e.target.checked)}
                    />
                    <label htmlFor={perm.id} className="cursor-pointer text-sm leading-normal">
                      {perm.labelTh}
                    </label>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>

      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onCancel}>
          ยกเลิก
        </Button>
        <Button
          type="button"
          disabled={!name.trim() || selected.size === 0 || isSaving}
          onClick={() =>
            onSave({
              name: name.trim(),
              permissionIds: allIds.filter((id) => selected.has(id)),
            })
          }
        >
          บันทึก
        </Button>
      </div>
    </div>
  );
}
