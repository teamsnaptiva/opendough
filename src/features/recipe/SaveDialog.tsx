import { useEffect, useState } from 'react';
import { useApp } from '../../app/AppContext';
import { Button, Dialog, TextArea, TextField } from '../../components/ui';

export function SaveDialog({
  open,
  onClose,
  onSave,
  title,
  defaultName,
  askName,
  summary,
  busy,
}: {
  open: boolean;
  onClose: () => void;
  onSave: (name: string, note: string) => void;
  title: string;
  defaultName: string;
  askName: boolean;
  summary?: React.ReactNode;
  busy?: boolean;
}) {
  const { t } = useApp();
  const [name, setName] = useState(defaultName);
  const [note, setNote] = useState('');
  useEffect(() => {
    if (open) {
      setName(defaultName);
      setNote('');
    }
  }, [open, defaultName]);
  const nameError = askName && !name.trim() ? t.numberErrors.empty : null;
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={title}
      footer={
        <>
          <Button onClick={onClose}>{t.common.cancel}</Button>
          <Button variant="primary" icon="check" disabled={Boolean(nameError) || busy} onClick={() => onSave(name.trim(), note.trim())}>
            {t.common.save}
          </Button>
        </>
      }
    >
      {askName && <TextField label={t.recipe.saveName} value={name} onChange={setName} error={nameError} maxLength={120} />}
      {summary}
      <TextArea
        label={askName ? t.recipe.saveNote : t.recipe.versionNote}
        value={note}
        onChange={setNote}
        hint={t.recipe.saveNotePlaceholderText}
        maxLength={500}
        rows={2}
      />
    </Dialog>
  );
}
