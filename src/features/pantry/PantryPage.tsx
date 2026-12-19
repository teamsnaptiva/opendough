import { useState } from 'react';
import { useApp } from '../../app/AppContext';
import { Button, Dialog, Empty, IconButton, NumberField, PageHead, SelectField, TextArea, TextField, useFeedback } from '../../components/ui';
import { gramsPerPackage, type Flour, type PriceEntry, type PriceUnit } from '../../domain/costing';
import { formatNumber, RULES } from '../../domain/numbers';
import { formatMoney } from '../../lib/format';
import { newId } from '../../lib/id';
import { useLive } from '../../lib/useLive';
import { deleteItem, listAll, putItem } from '../../storage/repo';

const CURRENCIES = ['TRY', 'EUR', 'USD', 'GBP'];
const KEYS = ['salt', 'sugar', 'oil', 'butter', 'yeast:instant', 'yeast:activeDry', 'yeast:fresh', 'water', 'custom'] as const;
type KeyChoice = (typeof KEYS)[number];

function blankFlour(currency: string): Flour {
  const now = Date.now();
  return { id: newId(), brand: '', name: '', proteinPct: null, w: null, packageGrams: 1000, price: null, currency, notes: '', createdAt: now, updatedAt: now };
}

function blankPrice(currency: string): PriceEntry {
  return { id: newId(), key: 'salt', label: '', packageAmount: 1, unit: 'kg', densityGPerMl: 1, price: 0, currency };
}

function CurrencyField({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const { t } = useApp();
  const opts = CURRENCIES.includes(value) ? CURRENCIES : [value, ...CURRENCIES];
  return <SelectField label={t.pantry.currency} value={value} onChange={onChange} options={opts.map((c) => ({ value: c, label: c }))} />;
}

export function PantryPage() {
  const { t, lang, settings, update } = useApp();
  const { confirm, toast, storageFailed } = useFeedback();
  const { data: flours } = useLive(() => listAll('flours'), [], ['flours']);
  const { data: prices } = useLive(() => listAll('prices'), [], ['prices']);
  const [flour, setFlour] = useState<Flour | null>(null);
  const [price, setPrice] = useState<PriceEntry | null>(null);
  const [keyChoice, setKeyChoice] = useState<KeyChoice>('salt');
  const [customName, setCustomName] = useState('');

  const saveFlour = async () => {
    if (!flour || !flour.name.trim()) return;
    try {
      await putItem('flours', { ...flour, brand: flour.brand.trim(), name: flour.name.trim(), updatedAt: Date.now() });
      setFlour(null);
      toast(t.common.saved);
    } catch (e) {
      storageFailed(e);
    }
  };
  const savePrice = async () => {
    if (!price) return;
    const key = keyChoice === 'custom' ? `name:${customName.trim().toLocaleLowerCase('tr-TR')}` : keyChoice;
    if (keyChoice === 'custom' && !customName.trim()) return;
    const label = keyChoice === 'custom' ? customName.trim() : t.pantry.keys[keyChoice];
    try {
      await putItem('prices', { ...price, key, label });
      setPrice(null);
      toast(t.common.saved);
    } catch (e) {
      storageFailed(e);
    }
  };
  const openPrice = (p: PriceEntry) => {
    setPrice(p);
    if ((KEYS as readonly string[]).includes(p.key)) {
      setKeyChoice(p.key as KeyChoice);
      setCustomName('');
    } else {
      setKeyChoice('custom');
      setCustomName(p.label);
    }
  };

  return (
    <div className="stack-lg">
      <PageHead title={t.pantry.title} lead={t.pantry.lead} />
      <section className="stack" aria-labelledby="flours-h">
        <div className="row-between">
          <h2 id="flours-h">{t.pantry.flours}</h2>
          <Button icon="plus" onClick={() => setFlour(blankFlour(settings.currency))}>
            {t.pantry.addFlour}
          </Button>
        </div>
        {flours && flours.length === 0 ? (
          <Empty icon="wheat">{t.pantry.noFlours}</Empty>
        ) : (
          <div className="list">
            {(flours ?? []).map((f) => (
              <div key={f.id} className="list-row">
                <div className="main">
                  <div className="title">
                    {`${f.brand} ${f.name}`.trim()}
                    {settings.defaultFlourId === f.id && (
                      <span className="chip ok" style={{ marginLeft: 8 }}>
                        {t.ovens.default}
                      </span>
                    )}
                  </div>
                  <div className="sub">
                    {[
                      f.proteinPct !== null ? `${t.pantry.protein} ${formatNumber(f.proteinPct, lang, 1)}` : null,
                      f.w !== null ? `W ${formatNumber(f.w, lang, 0)}` : null,
                      f.price !== null && f.packageGrams ? t.pantry.perKg(formatMoney((f.price / f.packageGrams) * 1000, f.currency, lang)) : null,
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </div>
                </div>
                {settings.defaultFlourId !== f.id && (
                  <Button size="sm" variant="ghost" onClick={() => void update({ defaultFlourId: f.id })}>
                    {t.ovens.makeDefault}
                  </Button>
                )}
                <IconButton icon="edit" label={`${t.common.edit}: ${f.name}`} onClick={() => setFlour({ ...f })} />
                <IconButton
                  icon="trash"
                  label={`${t.common.delete}: ${f.name}`}
                  onClick={async () => {
                    if (!(await confirm({ message: t.pantry.deleteFlourConfirm, confirmLabel: t.common.delete, danger: true }))) return;
                    try {
                      await deleteItem('flours', f.id);
                      if (settings.defaultFlourId === f.id) await update({ defaultFlourId: null });
                    } catch (e) {
                      storageFailed(e);
                    }
                  }}
                />
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="stack" aria-labelledby="prices-h">
        <div className="row-between">
          <h2 id="prices-h">{t.pantry.prices}</h2>
          <Button
            icon="plus"
            onClick={() => {
              setKeyChoice('salt');
              setCustomName('');
              setPrice(blankPrice(settings.currency));
            }}
          >
            {t.pantry.addPrice}
          </Button>
        </div>
        {prices && prices.length === 0 ? (
          <Empty icon="scale">{t.pantry.noPrices}</Empty>
        ) : (
          <div className="list">
            {(prices ?? []).map((p) => {
              const g = gramsPerPackage(p);
              return (
                <div key={p.id} className="list-row">
                  <div className="main">
                    <div className="title">{p.label}</div>
                    <div className="sub">
                      {formatMoney(p.price, p.currency, lang)} / {formatNumber(p.packageAmount, lang)} {p.unit}
                      {g > 0 ? ` · ${t.pantry.perKg(formatMoney((p.price / g) * 1000, p.currency, lang))}` : ''}
                    </div>
                  </div>
                  <IconButton icon="edit" label={`${t.common.edit}: ${p.label}`} onClick={() => openPrice(p)} />
                  <IconButton
                    icon="trash"
                    label={`${t.common.delete}: ${p.label}`}
                    onClick={async () => {
                      if (!(await confirm({ message: t.pantry.deletePriceConfirm, confirmLabel: t.common.delete, danger: true }))) return;
                      await deleteItem('prices', p.id).catch(storageFailed);
                    }}
                  />
                </div>
              );
            })}
          </div>
        )}
      </section>

      <Dialog
        open={flour !== null}
        onClose={() => setFlour(null)}
        title={flour && flours?.some((f) => f.id === flour.id) ? t.pantry.editFlour : t.pantry.addFlour}
        footer={
          <>
            <Button onClick={() => setFlour(null)}>{t.common.cancel}</Button>
            <Button variant="primary" disabled={!flour?.name.trim()} onClick={() => void saveFlour()}>
              {t.common.save}
            </Button>
          </>
        }
      >
        {flour && (
          <>
            <div className="grid-2">
              <TextField label={t.pantry.brand} value={flour.brand} onChange={(v) => setFlour({ ...flour, brand: v })} />
              <TextField
                label={t.pantry.flourName}
                value={flour.name}
                onChange={(v) => setFlour({ ...flour, name: v })}
                error={flour.name.trim() ? null : t.numberErrors.empty}
              />
              <NumberField
                label={t.pantry.protein}
                value={flour.proteinPct}
                rule={{ min: 0, max: 100 }}
                allowEmpty
                onEmpty={() => setFlour({ ...flour, proteinPct: null })}
                onCommit={(v) => setFlour({ ...flour, proteinPct: v })}
              />
              <NumberField
                label={t.pantry.w}
                value={flour.w}
                rule={{ min: 0, max: 1000 }}
                allowEmpty
                onEmpty={() => setFlour({ ...flour, w: null })}
                onCommit={(v) => setFlour({ ...flour, w: v })}
                hint={t.pantry.wHelp}
              />
              <NumberField
                label={t.pantry.packageGrams}
                value={flour.packageGrams}
                rule={{ min: 0, exclusiveMin: true, max: 1e6 }}
                allowEmpty
                onEmpty={() => setFlour({ ...flour, packageGrams: null })}
                onCommit={(v) => setFlour({ ...flour, packageGrams: v })}
              />
              <NumberField
                label={t.pantry.price}
                value={flour.price}
                rule={RULES.price}
                allowEmpty
                onEmpty={() => setFlour({ ...flour, price: null })}
                onCommit={(v) => setFlour({ ...flour, price: v })}
              />
              <CurrencyField value={flour.currency} onChange={(v) => setFlour({ ...flour, currency: v })} />
            </div>
            <TextArea label={t.common.notes} value={flour.notes} onChange={(v) => setFlour({ ...flour, notes: v })} rows={2} maxLength={2000} />
          </>
        )}
      </Dialog>

      <Dialog
        open={price !== null}
        onClose={() => setPrice(null)}
        title={price && prices?.some((p) => p.id === price.id) ? t.pantry.editPrice : t.pantry.addPrice}
        footer={
          <>
            <Button onClick={() => setPrice(null)}>{t.common.cancel}</Button>
            <Button variant="primary" disabled={keyChoice === 'custom' && !customName.trim()} onClick={() => void savePrice()}>
              {t.common.save}
            </Button>
          </>
        }
      >
        {price && (
          <>
            <SelectField<KeyChoice>
              label={t.pantry.ingredient}
              value={keyChoice}
              onChange={setKeyChoice}
              options={KEYS.map((k) => ({ value: k, label: t.pantry.keys[k] }))}
            />
            {keyChoice === 'custom' && (
              <TextField label={t.pantry.customKey} value={customName} onChange={setCustomName} error={customName.trim() ? null : t.numberErrors.empty} />
            )}
            <div className="grid-2">
              <NumberField
                label={t.pantry.packageAmount}
                value={price.packageAmount}
                rule={{ min: 0, exclusiveMin: true, max: 1e6 }}
                onCommit={(v) => setPrice({ ...price, packageAmount: v })}
              />
              <SelectField<PriceUnit>
                label={t.pantry.unit}
                value={price.unit}
                onChange={(v) => setPrice({ ...price, unit: v })}
                options={(['g', 'kg', 'ml', 'l'] as const).map((u) => ({ value: u, label: u }))}
              />
              {(price.unit === 'ml' || price.unit === 'l') && (
                <NumberField
                  label={t.pantry.density}
                  value={price.densityGPerMl}
                  rule={{ min: 0, exclusiveMin: true, max: 5 }}
                  onCommit={(v) => setPrice({ ...price, densityGPerMl: v })}
                  hint={t.pantry.densityHelp}
                />
              )}
              <NumberField label={t.pantry.price} value={price.price} rule={RULES.price} onCommit={(v) => setPrice({ ...price, price: v })} />
              <CurrencyField value={price.currency} onChange={(v) => setPrice({ ...price, currency: v })} />
            </div>
          </>
        )}
      </Dialog>
    </div>
  );
}
