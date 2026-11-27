import { ChangeEvent, FormEvent, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  FileText,
  Loader2,
  Sparkles,
  UploadCloud,
} from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import { SkillType } from '../types/ielts';

function detectFileType(name: string): 'PDF' | 'DOCX' | 'IMAGE' | null {
  const lower = name.toLowerCase();
  if (lower.endsWith('.pdf')) return 'PDF';
  if (lower.endsWith('.docx')) return 'DOCX';
  if (
    lower.endsWith('.png') ||
    lower.endsWith('.jpg') ||
    lower.endsWith('.jpeg') ||
    lower.endsWith('.webp')
  ) {
    return 'IMAGE';
  }
  return null;
}

export default function AdminUploadPage() {
  const navigate = useNavigate();
  const { simulateAiUpload } = useAppState();

  const [skill, setSkill] = useState<SkillType>('reading');
  const [selectedFile, setSelectedFile] = useState<{
    name: string;
    type: 'PDF' | 'DOCX' | 'IMAGE';
    sizeLabel: string;
  } | null>(null);
  const [error, setError] = useState('');
  const [processing, setProcessing] = useState(false);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    setError('');
    const file = e.target.files?.[0];
    if (!file) return;

    const detected = detectFileType(file.name);
    if (!detected) {
      setError('Chỉ hỗ trợ file PDF, DOCX hoặc ảnh (.jpg, .png, .webp).');
      return;
    }

    if (file.size > 20 * 1024 * 1024) {
      setError('Dung lượng file vượt quá giới hạn 20 MB.');
      return;
    }

    const kb = Math.round(file.size / 1024);
    const sizeLabel =
      kb >= 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${Math.max(1, kb)} KB`;

    setSelectedFile({ name: file.name, type: detected, sizeLabel });
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!selectedFile) {
      setError('Vui lòng chọn một tài liệu hoặc bấm "Chọn file mẫu để thử".');
      return;
    }

    setError('');
    setProcessing(true);

    setTimeout(() => {
      const { draftTest } = simulateAiUpload({
        fileName: selectedFile.name,
        fileType: selectedFile.type,
        fileSizeLabel: selectedFile.sizeLabel,
        skill,
      });
      setProcessing(false);
      navigate(`/admin/questions?testId=${draftTest.id}`);
    }, 900);
  };

  return (
    <div style={{ maxWidth: 820 }}>
      <div style={{ marginBottom: 22 }}>
        <h1 style={{ margin: '0 0 4px', fontSize: '1.5rem' }}>
          Tải tài liệu & AI trích xuất đề
        </h1>
        <p style={{ margin: 0, color: 'var(--text-muted)' }}>
          Tải file PDF, DOCX hoặc ảnh chụp đề thi. Ở Giai đoạn 3, Gemini API sẽ
          tách tự động đoạn văn, câu hỏi và đáp án để bạn duyệt trước khi xuất
          bản.
        </p>
      </div>

      <div className="card card-lg">
        {error && (
          <div className="alert alert-error">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Chọn kỹ năng của tài liệu</label>
            <div className="filter-tabs">
              {(
                [
                  ['reading', 'Reading (AI tự tách & chấm)'],
                  ['listening', 'Listening (AI tự tách & chấm)'],
                  ['writing', 'Writing (Tách đề, Admin chấm tay)'],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  className={`filter-tab ${skill === key ? 'active' : ''}`}
                  onClick={() => setSkill(key)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">
              Chọn file tài liệu (PDF, DOCX, JPG/PNG — tối đa 20 MB)
            </label>
            <label
              style={{
                border: '2px dashed var(--border-strong)',
                borderRadius: 12,
                padding: '32px 20px',
                textAlign: 'center',
                background: 'var(--surface-muted)',
                cursor: 'pointer',
                display: 'block',
              }}
            >
              <input
                type="file"
                accept=".pdf,.docx,.png,.jpg,.jpeg,.webp"
                onChange={handleFileChange}
                style={{ display: 'none' }}
              />
              <UploadCloud
                size={36}
                color="var(--primary)"
                style={{ marginBottom: 8 }}
              />
              <div style={{ fontWeight: 600 }}>
                Bấm để chọn file từ máy tính
              </div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-light)' }}>
                Hỗ trợ đề thi PDF chữ, PDF scan, Word (.docx) hoặc ảnh chụp
              </div>
            </label>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
              flexWrap: 'wrap',
              marginBottom: 18,
            }}
          >
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                setError('');
                setSelectedFile({
                  name: `ielts-${skill}-sample-2026.pdf`,
                  type: 'PDF',
                  sizeLabel: '1.6 MB',
                });
              }}
            >
              Chọn file mẫu để thử nhanh
            </button>

            {selectedFile && (
              <div className="badge badge-reading">
                <FileText size={14} />
                {selectedFile.name} ({selectedFile.type} •{' '}
                {selectedFile.sizeLabel})
              </div>
            )}
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={processing}
          >
            {processing ? (
              <>
                <Loader2 size={18} className="spin" />
                Đang mô phỏng AI phân tích cấu trúc...
              </>
            ) : (
              <>
                <Sparkles size={18} />
                Tải lên & Chạy AI nhận diện (Mẫu GĐ1)
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
