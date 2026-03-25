import { useState, useEffect } from 'react';
import api from '../utils/api';
import { Loader2, CheckCircle2, AlertCircle, Send, FileText, User, Mail, AtSign, MessageSquare, Image as ImageIcon, Link, AlignCenter, Calendar } from 'lucide-react';

interface FileData { _id: string; fileName: string; fileUrl: string; }

const inputBase: React.CSSProperties = {
    background: 'rgba(255,255,255,0.06)',
    border: '1px solid rgba(255,120,0,0.2)',
    borderRadius: '10px',
    color: 'white',
    padding: '9px 12px 9px 36px',
    width: '100%',
    outline: 'none',
    fontSize: '13px',
    transition: 'all 0.2s',
};

const labelStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    fontSize: '11px',
    fontWeight: '600',
    marginBottom: '5px',
    color: 'rgba(255,200,120,0.8)',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
};

const Field = ({ label, icon: Icon, ...props }: { label: string; icon: React.ElementType;[key: string]: any }) => (
    <div>
        <div style={labelStyle}><Icon size={12} />{label}</div>
        <div style={{ position: 'relative' }}>
            <div style={{ position: 'absolute', top: '50%', left: '11px', transform: 'translateY(-50%)', color: 'rgba(255,140,0,0.55)', pointerEvents: 'none' }}>
                <Icon size={14} />
            </div>
            <input {...props} style={inputBase}
                onFocus={e => { e.target.style.borderColor = 'rgba(255,140,0,0.7)'; e.target.style.boxShadow = '0 0 0 3px rgba(255,120,0,0.1)'; e.target.style.background = 'rgba(255,255,255,0.09)'; }}
                onBlur={e => { e.target.style.borderColor = 'rgba(255,120,0,0.2)'; e.target.style.boxShadow = 'none'; e.target.style.background = 'rgba(255,255,255,0.06)'; }}
            />
        </div>
    </div>
);

const SelectField = ({ label, icon: Icon, children, ...props }: { label: string; icon: React.ElementType; children: React.ReactNode;[key: string]: any }) => (
    <div>
        <div style={labelStyle}><Icon size={12} />{label}</div>
        <div style={{ position: 'relative' }}>
            <div style={{ position: 'absolute', top: '50%', left: '11px', transform: 'translateY(-50%)', color: 'rgba(255,140,0,0.55)', pointerEvents: 'none', zIndex: 1 }}>
                <Icon size={14} />
            </div>
            <select {...props} style={{
                ...inputBase,
                appearance: 'none',
                cursor: 'pointer',
                backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='rgba(255,140,0,0.5)'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'/%3E%3C/svg%3E")`,
                backgroundRepeat: 'no-repeat', backgroundPosition: 'right 10px center', backgroundSize: '14px', paddingRight: '32px',
            }}
                onFocus={e => { e.target.style.borderColor = 'rgba(255,140,0,0.7)'; e.target.style.boxShadow = '0 0 0 3px rgba(255,120,0,0.1)'; }}
                onBlur={e => { e.target.style.borderColor = 'rgba(255,120,0,0.2)'; e.target.style.boxShadow = 'none'; }}
            >{children}</select>
        </div>
    </div>
);

const ImageEmail = () => {
    const [formData, setFormData] = useState({
        fromName: '', fromEmail: '', replyTo: '', toName: '', toEmails: '',
        subject: '', disclaimer: '', disclaimerPosition: '', linkOnImage: '', fileUrl: ''
    });
    const [imageFiles, setImageFiles] = useState<FileData[]>([]);
    const [loading, setLoading] = useState(false);
    const [status, setStatus] = useState({ type: '', message: '' });
    const [isScheduled, setIsScheduled] = useState(false);
    const [scheduledAt, setScheduledAt] = useState('');

    useEffect(() => {
        api.get('/upload?limit=100').then(({ data }) => {
            const uploadedFiles = Array.isArray(data) ? data : data.files || [];
            setImageFiles(uploadedFiles.filter((f: any) => f.fileType === 'IMAGE'));
        }).catch(console.error);
    }, []);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
        setFormData({ ...formData, [e.target.name]: e.target.value });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const emailsArray = formData.toEmails.split(/[\s,]+/).filter(e => e.trim()).map(e => e.trim());
        if (!emailsArray.length) { setStatus({ type: 'error', message: 'Please provide at least one recipient email.' }); return; }
        if (isScheduled && !scheduledAt) { setStatus({ type: 'error', message: 'Please provide a schedule date and time.' }); return; }
        setLoading(true); setStatus({ type: '', message: '' });
        try {
            const endpoint = isScheduled ? '/emails/schedule' : '/emails/send';
            const payload: any = { type: 'Image', ...formData, toEmails: emailsArray };
            if (isScheduled) payload.scheduledAt = scheduledAt;

            await api.post(endpoint, payload);
            setStatus({ type: 'success', message: isScheduled ? `✓ Campaign scheduled for ${emailsArray.length} recipient(s)!` : `✓ Campaign sent to ${emailsArray.length} recipient(s)!` });
            setFormData({ fromName: '', fromEmail: '', replyTo: '', toName: '', toEmails: '', subject: '', disclaimer: '', disclaimerPosition: '', linkOnImage: '', fileUrl: '' });
            setScheduledAt('');
        } catch (err: any) {
            setStatus({ type: 'error', message: err.response?.data?.message || 'Failed to send campaign' });
        } finally { setLoading(false); }
    };

    return (
        <div className="max-w-2xl mx-auto pb-10 space-y-5">
            <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #FF6B00, #FF8C00)' }}>
                    <ImageIcon size={20} className="text-white" />
                </div>
                <div>
                    <h1 className="text-2xl font-extrabold text-white">Image Based Email</h1>
                    <p className="text-xs" style={{ color: 'rgba(255,200,120,0.6)' }}>Send an image as email campaign with optional link</p>
                </div>
            </div>

            <div className="rounded-2xl overflow-hidden" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,120,0,0.15)', backdropFilter: 'blur(12px)' }}>
                <div className="px-6 py-3" style={{ borderBottom: '1px solid rgba(255,120,0,0.1)', background: 'rgba(255,107,0,0.06)' }}>
                    <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: 'rgba(255,140,0,0.7)' }}>Campaign Details</p>
                </div>
                <div className="p-6 space-y-4">
                    {status.message && (
                        <div className="px-4 py-3 rounded-xl flex items-center gap-2 text-sm"
                            style={status.type === 'success'
                                ? { background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.3)', color: '#6ee7b7' }
                                : { background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', color: '#fca5a5' }}>
                            {status.type === 'success' ? <CheckCircle2 size={15} /> : <AlertCircle size={15} />}
                            {status.message}
                        </div>
                    )}
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <Field label="From Name" icon={User} type="text" name="fromName" required value={formData.fromName} onChange={handleChange} placeholder="First Last" />
                            <Field label="From Email" icon={Mail} type="email" name="fromEmail" value={formData.fromEmail} onChange={handleChange} placeholder="sender@gmail.com" />
                            <Field label="Reply To Email" icon={AtSign} type="email" name="replyTo" required value={formData.replyTo} onChange={handleChange} placeholder="reply@gmail.com" />
                            <Field label="To Name" icon={User} type="text" name="toName" value={formData.toName} onChange={handleChange} placeholder="Recipient Name" />
                            <div className="md:col-span-2">
                                <Field label="To Emails (comma or space separated)" icon={Mail} type="text" name="toEmails" required value={formData.toEmails} onChange={handleChange} placeholder="a@gmail.com, b@gmail.com" />
                            </div>
                            <div className="md:col-span-2">
                                <Field label="Subject" icon={MessageSquare} type="text" name="subject" required value={formData.subject} onChange={handleChange} placeholder="Subject of the email" />
                            </div>
                            <Field label="Disclaimer Text" icon={FileText} type="text" name="disclaimer" value={formData.disclaimer} onChange={handleChange} placeholder="Disclaimer text..." />
                            <SelectField label="Disclaimer Position" icon={AlignCenter} name="disclaimerPosition" value={formData.disclaimerPosition} onChange={handleChange}>
                                <option value="" disabled style={{ background: '#1a1035' }}>— Select Position —</option>
                                <option value="Bottom" style={{ background: '#1a1035' }}>Bottom</option>
                                <option value="Top" style={{ background: '#1a1035' }}>Top</option>
                            </SelectField>
                            <div className="md:col-span-2">
                                <Field label="Link on Image (URL)" icon={Link} type="url" name="linkOnImage" value={formData.linkOnImage} onChange={handleChange} placeholder="https://example.com" />
                            </div>
                        </div>

                        <SelectField label="Select Image File" icon={ImageIcon} name="fileUrl" required value={formData.fileUrl} onChange={handleChange}>
                            <option value="" disabled style={{ background: '#1a1035' }}>— Choose Image (JPEG / PNG / GIF) —</option>
                            {imageFiles.map(f => <option key={f._id} value={f.fileUrl} style={{ background: '#1a1035' }}>{f.fileName}</option>)}
                        </SelectField>
                        {imageFiles.length === 0 && <p className="text-xs" style={{ color: '#FB8500' }}>No image files found. <a href="/upload" className="underline">Upload one first.</a></p>}

                        <div className="md:col-span-2 pt-4 pb-2" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                            <div className="flex gap-6 items-center mb-4">
                                <label className="flex items-center gap-2 text-sm text-white cursor-pointer font-medium">
                                    <input type="radio" checked={!isScheduled} onChange={() => setIsScheduled(false)} className="w-4 h-4" style={{ accentColor: '#FF6B00' }} />
                                    Send Immediately
                                </label>
                                {/* <label className="flex items-center gap-2 text-sm text-white cursor-pointer font-medium">
                                    <input type="radio" checked={isScheduled} onChange={() => setIsScheduled(true)} className="w-4 h-4" style={{ accentColor: '#FF6B00' }} />
                                    Schedule for Later
                                </label> */}
                            </div>

                            {isScheduled && (
                                <div className="w-full md:w-1/2">
                                    <Field label="Scheduled Date & Time" icon={Calendar} type="datetime-local" required value={scheduledAt} onChange={(e: any) => setScheduledAt(e.target.value)} />
                                </div>
                            )}
                        </div>

                        <div className="flex justify-end pt-2" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                            <button type="submit" disabled={loading}
                                className="px-6 py-2.5 rounded-xl text-sm font-semibold text-white flex items-center gap-2 transition-all duration-200 disabled:opacity-50"
                                style={{ background: 'linear-gradient(135deg, #FF6B00, #FF8C00)', boxShadow: '0 6px 20px rgba(255,107,0,0.35)' }}
                                onMouseEnter={e => { if (!loading) (e.currentTarget as HTMLButtonElement).style.boxShadow = '0 10px 30px rgba(255,107,0,0.55)'; }}
                                onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.boxShadow = '0 6px 20px rgba(255,107,0,0.35)'; }}>
                                {loading ? <><Loader2 className="animate-spin" size={15} /> Processing...</> : <><Send size={15} /> {isScheduled ? 'Schedule Campaign' : 'Send Campaign'}</>}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default ImageEmail;
