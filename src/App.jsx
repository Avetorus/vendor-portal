import React, { useState, useMemo, useEffect } from 'react';

// --- Ikon SVG ---
const DashboardIcon = (props) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect></svg>;
const PackageIcon = (props) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v2" /><path d="m7 17 5 3 5-3" /><path d="M7 12v5l5 3v-5" /><path d="m12 22 5-3v-5l-5 3z" /><path d="M2 12h20" /></svg>;
const FileTextIcon = (props) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" /><polyline points="14 2 14 8 20 8" /><line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" /><line x1="10" y1="9" x2="8" y2="9" /></svg>;
const FileCheck2Icon = (props) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 22h14a2 2 0 0 0 2-2V7.5L14.5 2H6a2 2 0 0 0-2 2v4"/><path d="M14 2v6h6"/><path d="M3 15.6l2.1 2.1 4.2-4.2"/></svg>;
const ShoppingBagIcon = (props) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>;
const MenuIcon = (props) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="18" x2="21" y2="18" /></svg>;
const XIcon = (props) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>;
const BellIcon = (props) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>;


// --- Data Awal (Mock Data) ---
const initialAgreements = [ { id: 'MSA-2023-001', title: 'Master Service Agreement', effectiveDate: '2023-01-01', expiryDate: '2025-12-31', status: 'Aktif' }, { id: 'AMC-2023-015', title: 'Annual Maintenance Contract - Server', effectiveDate: '2023-11-01', expiryDate: '2024-10-31', status: 'Menunggu Tanda Tangan Vendor' }, { id: 'NDA-2022-042', title: 'Non-Disclosure Agreement', effectiveDate: '2022-05-10', expiryDate: '2023-10-30', status: 'Kadaluarsa' }];
const initialPurchaseOrders = [ { id: 'PO-2023-11-091', agreementId: 'MSA-2023-001', date: '2023-11-30', items: 'Pengadaan Laptop (5 unit)', total: 75000000, status: 'Baru' }, { id: 'PO-2023-11-090', agreementId: 'MSA-2023-001', date: '2023-11-29', items: 'Perpanjangan Lisensi Antivirus', total: 5000000, status: 'Baru' }, { id: 'PO-2023-11-088', agreementId: 'MSA-2023-001', date: '2023-11-25', items: 'Jasa Konsultasi IT', total: 15000000, status: 'Dikonfirmasi' }, { id: 'PO-2023-10-075', agreementId: 'NDA-2022-042', date: '2023-10-15', items: 'Paket Maintenance Server', total: 2500000, status: 'Selesai' }];
const initialVendorInvoices = [ { id: 'INV/VDR/11/015', agreementId: 'MSA-2023-001', poId: 'PO-2023-11-088', submissionDate: '2023-11-26', amount: 15000000, status: 'Diproses' }, { id: 'INV/VDR/10/042', agreementId: 'NDA-2022-042', poId: 'PO-2023-10-075', submissionDate: '2023-10-18', amount: 2500000, status: 'Lunas' }];

// --- Komponen UI Reusable ---
const Modal = ({ children, onClose }) => (<div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex justify-center items-center p-4" onClick={onClose}><div className="bg-white rounded-xl shadow-2xl w-full max-w-lg" onClick={e => e.stopPropagation()}><div className="flex justify-end p-2"><button onClick={onClose} className="text-slate-400 hover:text-slate-800"><XIcon className="w-6 h-6"/></button></div><div className="px-8 pb-8">{children}</div></div></div>);
const Notification = ({ message, type }) => (<div className={`fixed top-5 right-5 z-50 p-4 rounded-lg shadow-lg text-sm font-semibold text-white ${type === 'success' ? 'bg-green-500' : 'bg-red-500'}`}>{message}</div>);
const SkeletonLoader = () => (<div className="space-y-4"><div className="h-8 bg-slate-200 rounded w-1/3 animate-pulse"></div><div className="h-4 bg-slate-200 rounded w-1/2 animate-pulse"></div><div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pt-4"><div className="h-24 bg-slate-200 rounded animate-pulse"></div><div className="h-24 bg-slate-200 rounded animate-pulse"></div><div className="h-24 bg-slate-200 rounded animate-pulse"></div><div className="h-24 bg-slate-200 rounded animate-pulse"></div></div><div className="h-40 bg-slate-200 rounded animate-pulse mt-8"></div></div>);

// --- Komponen Halaman ---
const Dashboard = ({ setActivePage, po, invoices, agreements }) => {
    const isDateWithin30Days = (dateStr) => { const expiryDate = new Date(dateStr); const today = new Date(); const thirtyDaysFromNow = new Date(); thirtyDaysFromNow.setDate(today.getDate() + 30); return expiryDate > today && expiryDate <= thirtyDaysFromNow; };
    const urgentTasks = [
        ...agreements.filter(a => a.status === 'Menunggu Tanda Tangan Vendor').map(a => ({ type: 'Perjanjian', text: `Perjanjian ${a.id} perlu ditinjau & disetujui.`, action: () => setActivePage('agreements') })),
        ...agreements.filter(a => a.status === 'Aktif' && isDateWithin30Days(a.expiryDate)).map(a => ({ type: 'Perjanjian', text: `Perjanjian ${a.id} akan berakhir pada ${a.expiryDate}.`, action: () => setActivePage('agreements'), level: 'warning' })),
        ...po.filter(p => p.status === 'Baru').map(p => ({ type: 'PO', text: `PO ${p.id} menunggu konfirmasi Anda.`, action: () => setActivePage('orders') })),
    ];
    return (
        <div>
            <h2 className="text-3xl font-bold text-slate-800 mb-2">Selamat Datang, Vendor Sejahtera!</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 my-6">
                 <div className="bg-white p-4 rounded-lg shadow-md"><h3 className="text-sm font-semibold text-slate-500">Perjanjian Aktif</h3><p className="text-2xl font-bold text-green-600">{agreements.filter(a => a.status === 'Aktif').length}</p></div>
                <div className="bg-white p-4 rounded-lg shadow-md"><h3 className="text-sm font-semibold text-slate-500">PO Baru</h3><p className="text-2xl font-bold text-indigo-600">{po.filter(p => p.status === 'Baru').length}</p></div>
                <div className="bg-white p-4 rounded-lg shadow-md"><h3 className="text-sm font-semibold text-slate-500">Faktur Diproses</h3><p className="text-2xl font-semibold text-amber-600">{invoices.filter(i => i.status === 'Diproses').length}</p></div>
                <div className="bg-white p-4 rounded-lg shadow-md"><h3 className="text-sm font-semibold text-slate-500">Total Faktur Lunas</h3><p className="text-2xl font-semibold text-blue-600">{invoices.filter(i => i.status === 'Lunas').length}</p></div>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-md">
                <h3 className="text-lg font-semibold text-slate-800 mb-4">Tugas & Peringatan</h3>
                {urgentTasks.length > 0 ? (
                    <div className="space-y-3">{urgentTasks.map((task, i) => (<div key={i} className="flex justify-between items-center bg-slate-50 p-3 rounded-lg"><p className="text-sm text-slate-700"><span className={`font-bold ${task.level === 'warning' ? 'text-amber-600' : 'text-indigo-600'}`}>{task.type}:</span> {task.text}</p><button onClick={task.action} className="text-sm font-semibold text-indigo-600 hover:underline">Lihat</button></div>))}</div>
                ) : (<p className="text-sm text-slate-500">Tidak ada tugas mendesak saat ini. Kerja bagus!</p>)}
            </div>
        </div>
    );
};

const PurchaseOrdersPage = ({ po, setPo, agreements, showNotification, setActivePage, setInvoices, closeModal, showModal }) => {
    const [agreementFilter, setAgreementFilter] = useState('Semua');
    const filteredPOs = useMemo(() => agreementFilter === 'Semua' ? po : po.filter(p => p.agreementId === agreementFilter), [po, agreementFilter]);

    const showCreateInvoiceModal = (po) => showModal(<NewInvoiceForm onSubmit={(data) => { setInvoices(invs => [data, ...invs]); setPo(ps => ps.map(p => p.id === po.id ? { ...p, status: 'Selesai' } : p)); closeModal(); showNotification('Faktur berhasil diajukan.', 'success'); setActivePage('invoices'); }} onCancel={closeModal} po={po} />);
    
    const handleConfirmPO = (poId) => {
        setPo(ps => ps.map(p => p.id === poId ? { ...p, status: 'Dikonfirmasi' } : p));
        showNotification(`PO ${poId} berhasil dikonfirmasi.`, 'success');
    };

    const simulateNewPO = () => {
        const activeAgreements = agreements.filter(a => a.status === 'Aktif');
        if (activeAgreements.length === 0) {
            showNotification('Tidak dapat mensimulasikan PO, tidak ada perjanjian yang aktif.', 'error');
            return;
        }
        const randomAgreement = activeAgreements[Math.floor(Math.random() * activeAgreements.length)];
        const newPO = {
            id: `PO-${new Date().getFullYear()}-${new Date().getMonth() + 1}-${String(Math.floor(Math.random() * 1000)).padStart(3, '0')}`,
            agreementId: randomAgreement.id,
            date: new Date().toISOString().slice(0, 10),
            items: "Item Simulasi Baru",
            total: Math.floor(Math.random() * (50000000 - 1000000 + 1)) + 1000000,
            status: 'Baru'
        };
        setPo(prevPOs => [newPO, ...prevPOs]);
        showNotification(`PO ${newPO.id} baru telah diterima dari perusahaan.`, 'success');
    };

    const statusStyles = {
        'Baru': 'bg-blue-100 text-blue-800',
        'Dikonfirmasi': 'bg-yellow-100 text-yellow-800',
        'Selesai': 'bg-green-100 text-green-800',
    };

    return (
        <div>
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
                <h2 className="text-3xl font-bold text-slate-800">Purchase Orders (PO)</h2>
                <div className="flex flex-col sm:flex-row items-start sm:items-end gap-4 w-full sm:w-auto">
                    <div className="w-full sm:w-64"><label className="text-sm font-medium text-slate-600">Filter berdasarkan Perjanjian</label><select value={agreementFilter} onChange={e => setAgreementFilter(e.target.value)} className="w-full mt-1 border-slate-300 rounded-lg text-sm"><option value="Semua">Tampilkan Semua</option>{agreements.filter(a => a.status === 'Aktif' || po.some(p => p.agreementId === a.id)).map(a => <option key={a.id} value={a.id}>{a.id} - {a.title}</option>)}</select></div>
                    <button onClick={simulateNewPO} className="flex items-center justify-center gap-2 bg-slate-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-slate-700 transition-colors w-full sm:w-auto text-sm"><BellIcon className="w-4 h-4" /> Simulasikan PO Baru</button>
                </div>
            </div>
            <div className="bg-white rounded-lg shadow-md overflow-x-auto">
                <table className="w-full text-sm">
                    <thead className="bg-slate-50 text-left"><tr><th className="p-4 font-semibold text-slate-600">ID Pesanan</th><th className="p-4 font-semibold text-slate-600">Barang/Jasa</th><th className="p-4 font-semibold text-slate-600">Jumlah</th><th className="p-4 font-semibold text-slate-600">Status</th><th className="p-4 font-semibold text-slate-600">Aksi</th></tr></thead>
                    <tbody>
                        {filteredPOs.map(p => {
                            const parentAgreement = agreements.find(a => a.id === p.agreementId);
                            const isActionable = parentAgreement?.status === 'Aktif';
                            return (<tr key={p.id} className="border-t hover:bg-slate-50">
                                <td className="p-4"><p className="font-medium text-slate-800">{p.id}</p><p className="text-xs text-indigo-600 font-semibold">Perjanjian: {p.agreementId}</p></td><td className="p-4 text-slate-600">{p.items}</td><td className="p-4 font-medium text-slate-800">Rp {p.total.toLocaleString('id-ID')}</td>
                                <td className="p-4"><span className={`px-2 py-1 text-xs font-medium rounded-full ${statusStyles[p.status] || 'bg-gray-100 text-gray-800'}`}>{p.status}</span></td>
                                <td className="p-4 relative group">
                                    {p.status === 'Baru' && <button onClick={() => handleConfirmPO(p.id)} disabled={!isActionable} className="bg-blue-600 text-white px-3 py-1 text-xs rounded-md font-semibold disabled:bg-slate-300 disabled:cursor-not-allowed">Konfirmasi Pesanan</button>}
                                    {p.status === 'Dikonfirmasi' && <button onClick={() => showCreateInvoiceModal(p)} disabled={!isActionable} className="bg-indigo-600 text-white px-3 py-1 text-xs rounded-md font-semibold disabled:bg-slate-300 disabled:cursor-not-allowed">Ajukan Faktur</button>}
                                    {p.status === 'Selesai' && <span className="text-xs text-slate-500">Tidak ada aksi</span>}
                                    {!isActionable && p.status !== 'Selesai' && <div className="absolute left-0 bottom-full mb-2 w-max px-2 py-1 bg-slate-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity z-10">Tidak ada aksi. Perjanjian Induk '{p.agreementId}' sudah tidak aktif.</div>}
                                </td>
                            </tr>)
                        })}
                    </tbody>
                </table>
                 {filteredPOs.length === 0 && <p className="text-center text-slate-500 p-8">Tidak ada PO yang cocok dengan filter ini.</p>}
            </div>
        </div>
    );
};


const InvoicesPage = ({ invoices }) => {
    return (
        <div><h2 className="text-3xl font-bold text-slate-800 mb-6">Faktur Saya</h2><div className="bg-white rounded-lg shadow-md overflow-x-auto"><table className="w-full text-sm">
            <thead className="bg-slate-50 text-left"><tr><th className="p-4 font-semibold text-slate-600">ID Faktur</th><th className="p-4 font-semibold text-slate-600">Jumlah</th><th className="p-4 font-semibold text-slate-600">Status</th></tr></thead>
            <tbody>{invoices.map(inv => (<tr key={inv.id} className="border-t hover:bg-slate-50"><td className="p-4"><p className="font-medium text-slate-800">{inv.id}</p><p className="text-xs text-indigo-600 font-semibold">Perjanjian: {inv.agreementId}</p><p className="text-xs text-slate-500">PO: {inv.poId}</p></td><td className="p-4 font-medium text-slate-800">Rp {inv.amount.toLocaleString('id-ID')}</td><td className="p-4"><span className={`px-2 py-1 text-xs font-medium rounded-full ${inv.status === 'Diproses' ? 'bg-yellow-100 text-yellow-800' : inv.status === 'Lunas' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>{inv.status}</span></td></tr>))}</tbody>
        </table></div></div>
    );
};

const SignAgreementModal = ({ agreement, onSign, onCancel }) => {
    const [isChecked, setIsChecked] = useState(false);
    return (
        <div><h3 className="text-xl font-bold text-slate-800 mb-2">Tinjau & Tanda Tangan Perjanjian</h3><p className="text-sm text-slate-500 mb-4">{agreement.title}</p>
            <div className="p-4 bg-slate-50 border rounded-lg text-sm text-slate-600 max-h-48 overflow-y-auto"><p className="font-semibold mb-2">KLAUSUL UTAMA:</p><p>Dengan menandatangani perjanjian ini, Vendor ("Vendor Sejahtera") setuju untuk menyediakan layanan sebagaimana ditentukan dalam Lampiran A kepada Perusahaan ("PT. A") sesuai dengan syarat dan ketentuan yang diuraikan di sini...</p><p className="mt-2">[... sisa konten legal perjanjian ditampilkan di sini ...]</p></div>
            <div className="mt-6"><label className="flex items-center"><input type="checkbox" checked={isChecked} onChange={() => setIsChecked(!isChecked)} className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500" /><span className="ml-2 text-sm text-slate-700">Saya telah membaca dan menyetujui syarat dan ketentuan.</span></label></div>
            <div className="mt-6 flex justify-end gap-3"><button onClick={onCancel} className="bg-slate-100 text-slate-700 px-4 py-2 rounded-lg font-semibold">Batal</button><button onClick={onSign} disabled={!isChecked} className="bg-green-600 text-white px-4 py-2 rounded-lg font-semibold disabled:bg-green-300">Tanda Tangan & Setujui</button></div>
        </div>
    );
};
const AgreementsPage = ({ agreements, setAgreements, showNotification, showModal, closeModal }) => {
    const handleSign = (agreementId) => { setAgreements(ags => ags.map(a => a.id === agreementId ? { ...a, status: 'Aktif' } : a)); closeModal(); showNotification('Perjanjian berhasil ditandatangani.', 'success'); };
    const showSignModal = (agreement) => showModal(<SignAgreementModal agreement={agreement} onSign={() => handleSign(agreement.id)} onCancel={closeModal} />);
    const statusStyles = { 'Aktif': 'bg-green-100 text-green-800', 'Menunggu Tanda Tangan Vendor': 'bg-yellow-100 text-yellow-800', 'Kadaluarsa': 'bg-gray-100 text-gray-800' };
    return (
        <div><h2 className="text-3xl font-bold text-slate-800 mb-6">Manajemen Perjanjian</h2><div className="bg-white rounded-lg shadow-md overflow-x-auto"><table className="w-full text-sm">
            <thead className="bg-slate-50 text-left"><tr><th className="p-4 font-semibold text-slate-600">ID Perjanjian</th><th className="p-4 font-semibold text-slate-600">Judul</th><th className="p-4 font-semibold text-slate-600">Tanggal Berakhir</th><th className="p-4 font-semibold text-slate-600">Status</th><th className="p-4 font-semibold text-slate-600">Aksi</th></tr></thead>
            <tbody>{agreements.map(a => (<tr key={a.id} className="border-t hover:bg-slate-50">
                <td className="p-4"><p className="font-medium text-slate-800">{a.id}</p></td><td className="p-4 text-slate-600">{a.title}</td><td className="p-4 text-slate-600">{a.expiryDate}</td><td className="p-4"><span className={`px-2 py-1 text-xs font-medium rounded-full ${statusStyles[a.status]}`}>{a.status}</span></td>
                <td className="p-4">{a.status === 'Menunggu Tanda Tangan Vendor' ? <button onClick={() => showSignModal(a)} className="bg-green-600 text-white px-3 py-1 text-xs rounded-md font-semibold">Tinjau & Setujui</button> : <button className="bg-slate-100 text-slate-700 px-3 py-1 text-xs rounded-md font-semibold cursor-not-allowed">Lihat Detail</button>}</td>
            </tr>))}</tbody>
        </table></div></div>
    );
};
const NewInvoiceForm = ({ onSubmit, onCancel, po }) => ( <form onSubmit={(e) => { e.preventDefault(); onSubmit({ poId: po.id, id: `INV/VDR/${new Date().getMonth()+1}/${String(Math.floor(Math.random()*1000)).padStart(3,'0')}`, submissionDate: new Date().toISOString().slice(0, 10), amount: po.total, status: 'Diproses', agreementId: po.agreementId }) }}> <h3 className="text-xl font-bold text-slate-800 mb-1">Ajukan Faktur dari PO</h3><p className="text-sm text-slate-500 mb-4">{po.id}</p> <div className="space-y-4"><div className="p-3 bg-slate-50 rounded-lg text-sm"><p>Perjanjian: <span className="font-semibold">{po.agreementId}</span></p><p>Jumlah: <span className="font-semibold">Rp {po.total.toLocaleString('id-ID')}</span></p></div></div><div className="mt-6 flex justify-end gap-3"><button type="button" onClick={onCancel} className="bg-slate-100 text-slate-700 px-4 py-2 rounded-lg font-semibold">Batal</button><button type="submit" className="bg-indigo-600 text-white px-4 py-2 rounded-lg font-semibold">Ajukan Faktur</button></div></form> );


// --- Komponen Aplikasi Utama (Root) ---
export default function App() {
    const [activePage, setActivePage] = useState('dashboard');
    const [isSidebarOpen, setSidebarOpen] = useState(false);
    const [notification, setNotification] = useState(null);
    const [modalContent, setModalContent] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [purchaseOrders, setPurchaseOrders] = useState([]);
    const [vendorInvoices, setVendorInvoices] = useState([]);
    const [agreements, setAgreements] = useState([]);

    // Simulasi pengambilan data saat komponen pertama kali dimuat
    useEffect(() => { 
        setTimeout(() => { 
            setPurchaseOrders(initialPurchaseOrders); 
            setVendorInvoices(initialVendorInvoices); 
            setAgreements(initialAgreements); 
            setIsLoading(false); 
        }, 1500); 
    }, []);
    
    // Fungsi untuk menampilkan notifikasi
    const showNotification = (message, type = 'success') => { 
        setNotification({ message, type }); 
        setTimeout(() => setNotification(null), 3000); 
    };

    // Kumpulan props yang akan sering dioper ke komponen halaman
    const pageProps = { 
        showNotification, 
        showModal: setModalContent, 
        closeModal: () => setModalContent(null), 
        setActivePage 
    };

    // Fungsi untuk me-render komponen halaman yang aktif
    const renderContent = () => {
        if (isLoading) return <SkeletonLoader />;
        switch (activePage) {
            case 'orders': 
                return <PurchaseOrdersPage 
                            po={purchaseOrders} 
                            setPo={setPurchaseOrders} 
                            agreements={agreements} 
                            setInvoices={setVendorInvoices} 
                            {...pageProps} 
                        />;
            case 'invoices': 
                return <InvoicesPage invoices={vendorInvoices} {...pageProps} />;
            case 'agreements': 
                return <AgreementsPage 
                            agreements={agreements} 
                            setAgreements={setAgreements} 
                            {...pageProps} 
                        />;
            case 'dashboard': 
            default: 
                return <Dashboard 
                            po={purchaseOrders} 
                            invoices={vendorInvoices} 
                            agreements={agreements} 
                            {...pageProps} 
                        />;
        }
    };
    
    const navItems = [
        {id: 'dashboard', label: 'Dashboard', icon: DashboardIcon}, 
        {id: 'agreements', label: 'Perjanjian', icon: FileCheck2Icon}, 
        {id: 'orders', label: 'Purchase Orders', icon: ShoppingBagIcon}, 
        {id: 'invoices', label: 'Faktur', icon: FileTextIcon}
    ];

    return (
        <div className="flex h-screen bg-slate-100 font-sans">
            {/* Sidebar Navigasi */}
            <aside className={`bg-slate-800 text-white fixed inset-y-0 left-0 transform ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} md:relative md:translate-x-0 transition-transform z-30 w-64`}>
                <div className="flex items-center justify-center p-6 border-b border-slate-700">
                    <PackageIcon className="w-8 h-8 text-indigo-400" />
                    <h1 className="ml-3 text-2xl font-bold">Portal Vendor</h1>
                </div>
                <nav className="mt-6"> 
                    {navItems.map(item => (
                        <a 
                            key={item.id} 
                            href="#" 
                            onClick={(e)=>{
                                e.preventDefault();
                                setActivePage(item.id);
                                if(isSidebarOpen) { setSidebarOpen(false); }
                            }} 
                            className={`flex items-center px-6 py-4 text-sm font-medium ${activePage === item.id ? 'bg-indigo-600':'text-slate-300 hover:bg-slate-700'}`}
                        >
                            <item.icon className="w-5 h-5"/>
                            <span className="ml-4">{item.label}</span>
                        </a>
                    ))}
                </nav>
            </aside>

            {/* Konten Utama */}
            <div className="flex-1 flex flex-col overflow-hidden">
                <header className="flex justify-between items-center p-4 bg-white border-b md:justify-end">
                    <button className="text-slate-500 md:hidden" onClick={() => setSidebarOpen(s => !s)}>
                        <MenuIcon className="h-6 w-6"/>
                    </button>
                    <div className="flex items-center space-x-4">
                        <span className="text-sm font-medium text-slate-700 hidden sm:block">Vendor Sejahtera, PT</span>
                        <img src="https://placehold.co/40x40/E2E8F0/475569?text=VS" alt="Logo Vendor" className="w-10 h-10 rounded-full" />
                    </div>
                </header>
                <main className="flex-1 overflow-y-auto bg-slate-100 p-6 sm:p-8">
                    {renderContent()}
                </main>
            </div>

            {/* Komponen Notifikasi dan Modal (Global) */}
            {notification && <Notification message={notification.message} type={notification.type} />} 
            {modalContent && <Modal onClose={()=>setModalContent(null)}>{modalContent}</Modal>}
        </div>
    );
}

