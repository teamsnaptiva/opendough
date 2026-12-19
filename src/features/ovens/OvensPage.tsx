import { useState } from 'react';
import { useApp } from '../../app/AppContext';
import {
  Button,
  Dialog,
  Empty,
  IconButton,
  Notice,
  NumberField,
  PageHead,
  Segmented,
  SelectField,
  TextArea,
  TextField,
  useFeedback,
} from '../../components/ui';
import { formatNumber, RULES } from '../../domain/numbers';
import { validateOven, type OvenProfile } from '../../domain/ovens';
import { OVEN_TYPES, type OvenType } from '../../domain/types';
import { newId } from '../../lib/id';
import { useLive } from '../../lib/useLive';
import { deleteItem, listAll, putItem } from '../../storage/repo';

function blank(): OvenProfile {
  const now = Date.now();
  return {
    id: newId(),
    name: '',
    type: 'home',
    shape: 'rect',
    diameterCm: null,
    widthCm: 44,
    depthCm: 36,
    maxTempC: 250,
    capacity: 1,
    preheatMinutes: 45,
    notes: '',
    createdAt: now,
    updatedAt: now,
  };
}

export function OvensPage() {
  const { t, lang, settings, update } = useApp();
  const { confirm, toast, storageFailed } = useFeedback();
  const { data: ovens } = useLive(() => listAll('ovens'), [], ['ovens']);
  const [edit, setEdit] = useState<OvenProfile | null>(null);
  const errs = edit ? validateOven(edit) : [];
  const err = (k: string) => (errs.includes(k) ? t.numberErrors.invalid : null);

  const save = async () => {
    if (!edit || errs.length) return;
    try {
      const o = { ...edit, name: edit.name.trim(), updatedAt: Date.now() };
      await putItem('ovens', o);
      if (!settings.defaultOvenId) await update({ defaultOvenId: o.id });
      setEdit(null);
      toast(t.common.saved);
    } catch (e) {
      storageFailed(e);
    }
  };

  return (
    <div className="stack">
      <PageHead
        title={t.ovens.title}
        lead={t.ovens.lead}
        actions={
          <Button variant="primary" icon="plus" onClick={() => setEdit(blank())}>
            {t.ovens.add}
          </Button>
        }
      />
      <Notice>{t.ovens.brandNote}</Notice>
      {ovens && ovens.length === 0 ? (
        <Empty
          icon="oven"
          action={
            <Button variant="primary" icon="plus" onClick={() => setEdit(blank())}>
              {t.ovens.add}
            </Button>
          }
        >
          {t.ovens.empty}
        </Empty>
      ) : (
        <div className="list">
          {(ovens ?? []).map((o) => (
            <div key={o.id} className="list-row">
              <div className="main">
                <div className="title">
                  {o.name}
                  {settings.defaultOvenId === o.id && (
                    <span className="chip ok" style={{ marginLeft: 8 }}>
                      {t.ovens.default}
                    </span>
                  )}
                </div>
                <div className="sub">
                  {t.ovenTypes[o.type]} ·{' '}
                  {o.shape === 'circle'
                    ? `Ø ${formatNumber(o.diameterCm ?? 0, lang)} cm`
                    : `${formatNumber(o.widthCm ?? 0, lang)} × ${formatNumber(o.depthCm ?? 0, lang)} cm`}{' '}
                  · {t.ovens.summary(formatNumber(o.maxTempC, lang), o.capacity)}
                </div>
              </div>
              {settings.defaultOvenId !== o.id && (
                <Button size="sm" variant="ghost" onClick={() => void update({ defaultOvenId: o.id })}>
                  {t.ovens.makeDefault}
                </Button>
              )}
              <IconButton icon="edit" label={`${t.common.edit}: ${o.name}`} onClick={() => setEdit({ ...o })} />
              <IconButton
                icon="trash"
                label={`${t.common.delete}: ${o.name}`}
                onClick={async () => {
                  if (!(await confirm({ message: t.ovens.deleteConfirm, confirmLabel: t.common.delete, danger: true }))) return;
                  try {
                    await deleteItem('ovens', o.id);
                    if (settings.defaultOvenId === o.id) await update({ defaultOvenId: null });
                  } catch (e) {
                    storageFailed(e);
                  }
                }}
              />
            </div>
          ))}
        </div>
      )}
      <Dialog
        open={edit !== null}
        onClose={() => setEdit(null)}
        title={edit && ovens?.some((o) => o.id === edit.id) ? t.ovens.edit : t.ovens.add}
        footer={
          <>
            <Button onClick={() => setEdit(null)}>{t.common.cancel}</Button>
            <Button variant="primary" disabled={errs.length > 0} onClick={() => void save()}>
              {t.common.save}
            </Button>
          </>
        }
      >
        {edit && (
          <>
            <TextField
              label={t.ovens.name}
              value={edit.name}
              onChange={(v) => setEdit({ ...edit, name: v })}
              error={edit.name.trim() ? null : t.numberErrors.empty}
            />
            <SelectField<OvenType>
              label={t.ovens.type}
              value={edit.type}
              onChange={(v) => setEdit({ ...edit, type: v })}
              options={OVEN_TYPES.map((o) => ({ value: o, label: t.ovenTypes[o] }))}
            />
            <Segmented
              legend={t.ovens.shape}
              value={edit.shape}
              onChange={(v) =>
                setEdit({
                  ...edit,
                  shape: v,
                  diameterCm: v === 'circle' ? (edit.diameterCm ?? 33) : edit.diameterCm,
                  widthCm: v === 'rect' ? (edit.widthCm ?? 44) : edit.widthCm,
                  depthCm: v === 'rect' ? (edit.depthCm ?? 36) : edit.depthCm,
                })
              }
              options={[
                { value: 'rect', label: t.ovens.rect },
                { value: 'circle', label: t.ovens.circle },
              ]}
            />
            <div className="grid-2">
              {edit.shape === 'circle' ? (
                <NumberField label={t.ovens.diameter} value={edit.diameterCm} rule={RULES.dimensionCm} onCommit={(v) => setEdit({ ...edit, diameterCm: v })} />
              ) : (
                <>
                  <NumberField label={t.ovens.width} value={edit.widthCm} rule={RULES.dimensionCm} onCommit={(v) => setEdit({ ...edit, widthCm: v })} />
                  <NumberField label={t.ovens.depth} value={edit.depthCm} rule={RULES.dimensionCm} onCommit={(v) => setEdit({ ...edit, depthCm: v })} />
                </>
              )}
              <NumberField label={t.ovens.maxTemp} value={edit.maxTempC} rule={{ min: 1, max: 600 }} onCommit={(v) => setEdit({ ...edit, maxTempC: v })} />
              <NumberField
                label={t.ovens.capacity}
                value={edit.capacity}
                rule={RULES.count}
                stepper
                maxFraction={0}
                onCommit={(v) => setEdit({ ...edit, capacity: v })}
              />
              <NumberField
                label={t.ovens.preheat}
                value={edit.preheatMinutes}
                rule={{ min: 0, max: 240 }}
                onCommit={(v) => setEdit({ ...edit, preheatMinutes: v })}
              />
            </div>
            {err('maxTempC') && <p className="error small">{t.ovens.maxTemp}</p>}
            <TextArea label={t.common.notes} value={edit.notes} onChange={(v) => setEdit({ ...edit, notes: v })} rows={2} maxLength={2000} />
          </>
        )}
      </Dialog>
    </div>
  );
}
