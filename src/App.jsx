import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { 
  LayoutDashboard, 
  FileText, 
  Receipt, 
  Users, 
  Menu, 
  X, 
  ChevronLeft, 
  FileSignature, 
  Bell, 
  Inbox, 
  CheckCircle, 
  AlertTriangle, 
  CalendarOff, 
  Briefcase
} from 'lucide-react';

// --- Helper Functions ---

/**
 * Mendapatkan tanggal di masa depan atau masa lalu.
 * @param {number} days - Jumlah hari dari sekarang (negatif untuk masa lalu)
 * @returns {string} - Tanggal dalam format ISO string
 */
const getRelativeDate = (days) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString();
};

/**
 * Memformat angka menjadi format mata uang Rupiah.
 * @param {number} number - Angka yang akan diformat
 * @returns {string} - String mata uang
 */
const formatRupiah = (number) => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(number);
};

/**
 * Memformat string tanggal ISO menjadi format lokal Indonesia.
 * @param {string} dateString - String tanggal ISO
 * @returns {string} - Tanggal yang diformat
 */
const formatDate = (dateString) => {
  return new Date(dateString).toLocaleDateString('id-ID', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

// --- Mock Data ---

const INITIAL_AGREEMENTS = [
  { id: 'AGR-CPO-24', title: 'Kontrak Angkutan CPO 2024', endDate: getRelativeDate(300), status: 'Aktif' },
  { id: 'AGR-PUPUK-24', title: 'Perjanjian Pasokan Pupuk NPK', endDate: getRelativeDate(60), status: 'Aktif' },
  { id: 'AGR-SEWA-25', title: 'Kontrak Sewa Truk Tangki 2025', endDate: getRelativeDate(45), status: 'Menunggu Tanda Tangan Vendor' },
  { id: 'AGR-ALBER-23', title: 'Jasa Servis Alat Berat 2023', endDate: getRelativeDate(-50), status: 'Kadaluarsa' },
  { id: 'AGR-BIBIT-24', title: 'Pengadaan Bibit Sawit Unggul', endDate: getRelativeDate(20), status: 'Aktif' },
];

const INITIAL_PURCHASE_ORDERS = [
  { id: 'PO-CPO-1101', agreementId: 'AGR-CPO-24', item: 'Pengiriman 800 ton CPO (Batch 1)', amount: 120000000, status: 'Baru' },
  { id: 'PO-PUPUK-1102', agreementId: 'AGR-PUPUK-24', item: 'Pengadaan 150 ton Pupuk NPK 13-6-27', amount: 825000000, status: 'Selesai' },
  { id: 'PO-BIBIT-1103', agreementId: 'AGR-BIBIT-24', item: 'Pembelian 10.000 bibit DxP Simalungun', amount: 500000000, status: 'Dikonfirmasi' },
  { id: 'PO-CPO-1104', agreementId: 'AGR-CPO-24', item: 'Sewa 5 Truk Tangki (Darurat)', amount: 25000000, status: 'Baru' },
  { id: 'PO-PUPUK-1099', agreementId: 'AGR-PUPUK-24', item: 'Pengadaan 50 ton Pupuk KCL', amount: 275000000, status: 'Selesai' },
];

const INITIAL_INVOICES = [
  { id: 'INV-901', poId: 'PO-PUPUK-1102', amount: 825000000, status: 'Lunas' },
  { id: 'INV-902', poId: 'PO-PUPUK-1099', amount: 275000000, status: 'Diproses' },
];

// --- Reusable UI Components ---

/**
 * Komponen Badge untuk menampilkan status.
 * @param {{ status: 'Aktif' | 'Menunggu Tanda Tangan Vendor' | 'Kadaluarsa' | 'Baru' | 'Dikonfirmasi' | 'Selesai' | 'Diproses' | 'Lunas' }} props
 */
const StatusBadge = ({ status }) => {
  const statusConfig = {
    'Aktif': 'bg-green-100 text-green-800',
    'Menunggu Tanda Tangan Vendor': 'bg-yellow-100 text-yellow-800',
    'Kadaluarsa': 'bg-red-100 text-red-800',
    'Baru': 'bg-blue-100 text-blue-800',
    'Dikonfirmasi': 'bg-indigo-100 text-indigo-800',
    'Selesai': 'bg-gray-100 text-gray-800',
    'Diproses': 'bg-purple-100 text-purple-800',
    'Lunas': 'bg-green-100 text-green-800',
  };
  const config = statusConfig[status] || 'bg-gray-100 text-gray-800';
  return (
    <span className={`px-3 py-1 text-xs font-medium rounded-full ${config}`}>
      {status}
    </span>
  );
};

/**
 * Komponen Modal generik.
 */
const Modal = ({ isOpen, onClose, title, children }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 transition-opacity duration-300">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-lg mx-4 transition-transform duration-300 transform scale-95 opacity-0 animate-modal-in">
        <div className="flex items-center justify-between p-4 border-b">
          <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X size={20} />
          </button>
        </div>
        <div className="p-6">
          {children}
        </div>
      </div>
    </div>
  );
};

/**
 * Komponen Kartu Statistik untuk Dashboard.
 */
const StatCard = ({ title, value, icon, color }) => {
  const Icon = icon;
  return (
    <div className="bg-white p-6 rounded-lg shadow-md flex items-center space-x-4">
      <div className={`p-3 rounded-full ${color}`}>
        <Icon size={24} className="text-white" />
      </div>
      <div>
        <p className="text-sm font-medium text-gray-500">{title}</p>
        <p className="text-2xl font-semibold text-gray-900">{value}</p>
      </div>
    </div>
  );
};

// --- Skeleton Loader Components ---

const StatCardSkeleton = () => (
  <div className="bg-white p-6 rounded-lg shadow-md flex items-center space-x-4 animate-pulse">
    <div className="p-3 rounded-full bg-gray-200 h-12 w-12"></div>
    <div className="flex-1 space-y-2">
      <div className="h-4 bg-gray-200 rounded w-3/4"></div>
      <div className="h-6 bg-gray-200 rounded w-1/2"></div>
    </div>
  </div>
);

const TaskListSkeleton = () => (
  <div className="bg-white p-6 rounded-lg shadow-md animate-pulse">
    <div className="h-6 bg-gray-200 rounded w-1/3 mb-4"></div>
    <div className="space-y-4">
      {[1, 2, 3].map(i => (
        <div key={i} className="flex items-center space-x-3">
          <div className="h-8 w-8 rounded-full bg-gray-200"></div>
          <div className="h-4 bg-gray-200 rounded flex-1"></div>
        </div>
      ))}
    </div>
  </div>
);

const TableSkeleton = ({ rows = 5, cols = 4 }) => (
  <div className="bg-white rounded-lg shadow-md overflow-hidden animate-pulse">
    <table className="w-full">
      <thead className="bg-gray-50">
        <tr>
          {[...Array(cols)].map((_, i) => (
            <th key={i} className="p-4">
              <div className="h-4 bg-gray-200 rounded w-3/4"></div>
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {[...Array(rows)].map((_, i) => (
          <tr key={i} className="border-b border-gray-100">
            {[...Array(cols)].map((_, j) => (
              <td key={j} className="p-4">
                <div className="h-4 bg-gray-200 rounded"></div>
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

// --- Notification Components ---

const Notification = ({ message, type, onClose }) => {
  const isSuccess = type === 'success';
  
  useEffect(() => {
    const timer = setTimeout(onClose, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div className={`relative w-full max-w-sm p-4 mb-4 rounded-lg shadow-lg ${isSuccess ? 'bg-green-500' : 'bg-red-500'} text-white`}>
      <div className="flex items-start">
        <div className="flex-shrink-0">
          {isSuccess ? <CheckCircle size={20} /> : <AlertTriangle size={20} />}
        </div>
        <div className="ml-3 w-0 flex-1 pt-0.5">
          <p className="text-sm font-medium">{message}</p>
        </div>
        <div className="ml-4 flex-shrink-0 flex">
          <button onClick={onClose} className="inline-flex text-white hover:text-gray-200">
            <span className="sr-only">Close</span>
            <X size={20} />
          </button>
        </div>
      </div>
    </div>
  );
};

const NotificationHost = ({ notifications, removeNotification }) => (
  <div className="fixed top-4 right-4 z-[100] w-full max-w-sm">
    {notifications.map(notif => (
      <Notification
        key={notif.id}
        message={notif.message}
        type={notif.type}
        onClose={() => removeNotification(notif.id)}
      />
    ))}
  </div>
);


// --- Page Components ---

const Dashboard = ({ stats, tasks, isLoading }) => {
  return (
    <div className="space-y-6">
      {/* Bagian Kartu Statistik */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {isLoading ? (
          <>
            <StatCardSkeleton />
            <StatCardSkeleton />
            <StatCardSkeleton />
            <StatCardSkeleton />
          </>
        ) : (
          <>
            <StatCard title="Perjanjian Aktif" value={stats.activeAgreements} icon={FileText} color="bg-blue-500" />
            <StatCard title="PO Baru" value={stats.newPOs} icon={Inbox} color="bg-yellow-500" />
            <StatCard title="Faktur Diproses" value={stats.processingInvoices} icon={Receipt} color="bg-purple-500" />
            <StatCard title="Faktur Lunas" value={stats.paidInvoices} icon={CheckCircle} color="bg-green-500" />
          </>
        )}
      </div>
      
      {/* Bagian Tugas & Peringatan */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Tugas & Peringatan</h2>
        {isLoading ? (
          <TaskListSkeleton />
        ) : (
          <div className="space-y-4">
            {tasks.length === 0 ? (
              <p className="text-gray-500">Tidak ada tugas atau peringatan saat ini.</p>
            ) : (
              tasks.map(task => (
                <div key={task.id} className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                  <div className={`p-2 rounded-full ${task.color}`}>
                    <task.icon size={20} className="text-white" />
                  </div>
                  <p className="text-sm font-medium text-gray-700">{task.text}</p>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};

const PerjanjianPage = ({ agreements, isLoading, onSignRequest }) => {
  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden">
      {isLoading ? (
        <TableSkeleton cols={5} />
      ) : (
        <table className="w-full text-left">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="p-4 text-sm font-semibold text-gray-600">ID Perjanjian</th>
              <th className="p-4 text-sm font-semibold text-gray-600">Judul</th>
              <th className="p-4 text-sm font-semibold text-gray-600">Tanggal Berakhir</th>
              <th className="p-4 text-sm font-semibold text-gray-600">Status</th>
              <th className="p-4 text-sm font-semibold text-gray-600">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {agreements.map(agreement => (
              <tr key={agreement.id} className="border-b border-gray-100 hover:bg-gray-50">
                <td className="p-4 text-sm text-gray-700">{agreement.id}</td>
                <td className="p-4 text-sm text-gray-900 font-medium">{agreement.title}</td>
                <td className="p-4 text-sm text-gray-700">{formatDate(agreement.endDate)}</td>
                <td className="p-4 text-sm text-gray-700">
                  <StatusBadge status={agreement.status} />
                </td>
                <td className="p-4 text-sm text-gray-700">
                  {agreement.status === 'Menunggu Tanda Tangan Vendor' && (
                    <button 
                      onClick={() => onSignRequest(agreement)}
                      className="text-sm font-medium text-blue-600 hover:text-blue-800"
                    >
                      Tinjau & Setujui
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

const PurchaseOrderPage = ({ 
  purchaseOrders, 
  agreements, 
  isLoading, 
  onConfirm, 
  onSubmitInvoiceRequest, 
  onSimulatePO 
}) => {
  const [filterAgreementId, setFilterAgreementId] = useState('');

  const filteredPOs = useMemo(() => {
    if (!filterAgreementId) {
      return purchaseOrders;
    }
    return purchaseOrders.filter(po => po.agreementId === filterAgreementId);
  }, [purchaseOrders, filterAgreementId]);

  return (
    <div className="space-y-4">
      {/* Header Halaman & Filter */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="flex-1 w-full md:w-auto">
          <label htmlFor="agreementFilter" className="block text-sm font-medium text-gray-700 mb-1">
            Filter berdasarkan Perjanjian
          </label>
          <select
            id="agreementFilter"
            value={filterAgreementId}
            onChange={e => setFilterAgreementId(e.target.value)}
            className="w-full md:w-72 block pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md shadow-sm"
          >
            <option value="">Semua Perjanjian</option>
            {agreements.map(ag => (
              <option key={ag.id} value={ag.id}>{ag.id} - {ag.title}</option>
            ))}
          </select>
        </div>
        <button
          onClick={onSimulatePO}
          className="w-full md:w-auto px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-md shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
        >
          Simulasikan PO Baru
        </button>
      </div>

      {/* Tabel PO */}
      <div className="bg-white rounded-lg shadow-md overflow-x-auto">
        {isLoading ? (
          <TableSkeleton cols={5} />
        ) : (
          <table className="w-full min-w-max text-left">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="p-4 text-sm font-semibold text-gray-600">ID Pesanan</th>
                <th className="p-4 text-sm font-semibold text-gray-600">Barang/Jasa</th>
                <th className="p-4 text-sm font-semibold text-gray-600">Jumlah</th>
                <th className="p-4 text-sm font-semibold text-gray-600">Status</th>
                <th className="p-4 text-sm font-semibold text-gray-600">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filteredPOs.length === 0 ? (
                <tr>
                  <td colSpan="5" className="text-center p-6 text-gray-500">
                    Tidak ada Purchase Order yang ditemukan.
                  </td>
                </tr>
              ) : (
                filteredPOs.map(po => (
                  <tr key={po.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="p-4 text-sm text-gray-700">{po.id}</td>
                    <td className="p-4 text-sm text-gray-900 font-medium">{po.item}</td>
                    <td className="p-4 text-sm text-gray-700">{formatRupiah(po.amount)}</td>
                    <td className="p-4 text-sm text-gray-700">
                      <StatusBadge status={po.status} />
                    </td>
                    <td className="p-4 text-sm text-gray-700">
                      {po.status === 'Baru' && (
                        <button
                          onClick={() => onConfirm(po.id)}
                          className="text-sm font-medium text-green-600 hover:text-green-800"
                        >
                          Konfirmasi Pesanan
                        </button>
                      )}
                      {po.status === 'Dikonfirmasi' && (
                        <button
                          onClick={() => onSubmitInvoiceRequest(po)}
                          className="text-sm font-medium text-blue-600 hover:text-blue-800"
                        >
                          Ajukan Faktur
                        </button>
                      )}
                      {po.status === 'Selesai' && (
                        <span className="text-sm text-gray-500">-</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

const FakturPage = ({ invoices, isLoading }) => {
  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden">
      {isLoading ? (
        <TableSkeleton cols={4} />
      ) : (
        <table className="w-full text-left">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="p-4 text-sm font-semibold text-gray-600">ID Faktur</th>
              <th className="p-4 text-sm font-semibold text-gray-600">ID PO Terkait</th>
              <th className="p-4 text-sm font-semibold text-gray-600">Jumlah</th>
              <th className="p-4 text-sm font-semibold text-gray-600">Status</th>
            </tr>
          </thead>
          <tbody>
            {invoices.map(invoice => (
              <tr key={invoice.id} className="border-b border-gray-100 hover:bg-gray-50">
                <td className="p-4 text-sm text-gray-700">{invoice.id}</td>
                <td className="p-4 text-sm text-gray-900 font-medium">{invoice.poId}</td>
                <td className="p-4 text-sm text-gray-700">{formatRupiah(invoice.amount)}</td>
                <td className="p-4 text-sm text-gray-700">
                  <StatusBadge status={invoice.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

// --- Navigation Components ---

const Sidebar = ({ currentPage, setCurrentPage, isSidebarOpen, setIsSidebarOpen }) => {
  const navItems = [
    { name: 'Dashboard', icon: LayoutDashboard, page: 'dashboard' },
    { name: 'Manajemen Perjanjian', icon: FileText, page: 'perjanjian' },
    { name: 'Purchase Orders', icon: Briefcase, page: 'po' },
    { name: 'Faktur', icon: Receipt, page: 'faktur' },
  ];

  const NavLink = ({ item }) => (
    <button
      onClick={() => {
        setCurrentPage(item.page);
        if (window.innerWidth < 768) setIsSidebarOpen(false); // Auto-close on mobile
      }}
      className={`flex items-center w-full px-4 py-3 rounded-lg transition-colors duration-200 ${
        currentPage === item.page
          ? 'bg-blue-600 text-white'
          : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
      }`}
    >
      <item.icon size={20} className="mr-3" />
      <span className="font-medium">{item.name}</span>
    </button>
  );

  return (
    <>
      {/* Overlay for mobile */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 z-30 bg-black bg-opacity-50 md:hidden"
          onClick={() => setIsSidebarOpen(false)}
        ></div>
      )}
      
      {/* Sidebar */}
      <nav 
        className={`fixed md:relative z-40 flex flex-col h-screen bg-white shadow-lg transition-transform duration-300 ease-in-out ${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } md:translate-x-0 w-64`}
      >
        <div className="flex items-center justify-between p-4 border-b">
          <span className="text-xl font-bold text-blue-600">PortalVendor</span>
          <button className="md:hidden text-gray-500 hover:text-gray-700" onClick={() => setIsSidebarOpen(false)}>
            <ChevronLeft size={24} />
          </button>
        </div>
        <div className="flex-1 p-4 space-y-2 overflow-y-auto">
          {navItems.map(item => (
            <NavLink key={item.page} item={item} />
          ))}
        </div>
        <div className="p-4 border-t">
          <div className="flex items-center space-x-3">
            <img 
              className="h-10 w-10 rounded-full" 
              src="https://placehold.co/100x100/E2E8F0/4A5568?text=V" 
              alt="Vendor"
            />
            <div>
              <p className="font-semibold text-gray-800">Nama Vendor</p>
              <p className="text-sm text-gray-500">vendor@email.com</p>
            </div>
          </div>
        </div>
      </nav>
    </>
  );
};

const Header = ({ toggleSidebar, currentPageTitle }) => {
  return (
    <header className="sticky top-0 z-20 bg-white shadow-sm">
      <div className="flex items-center justify-between h-16 px-4 md:px-8">
        <div className="flex items-center">
          <button
            className="md:hidden text-gray-500 hover:text-gray-700 mr-4"
            onClick={toggleSidebar}
          >
            <Menu size={24} />
          </button>
          <h1 className="text-xl font-semibold text-gray-900">{currentPageTitle}</h1>
        </div>
        <div className="flex items-center space-x-4">
          <button className="text-gray-500 hover:text-gray-700">
            <Bell size={20} />
          </button>
          <img 
            className="h-9 w-9 rounded-full hidden md:block" 
            src="https://placehold.co/100x100/E2E8F0/4A5568?text=V" 
            alt="Vendor"
          />
        </div>
      </div>
    </header>
  );
};

// --- Modal Content Components ---

const SignAgreementModal = ({ agreement, onSign, onClose }) => {
  const [isChecked, setIsChecked] = useState(false);

  return (
    <div className="space-y-4">
      <p className="text-gray-600">
        Anda akan meninjau dan menandatangani perjanjian: 
        <strong className="text-gray-900"> "{agreement.title}"</strong>.
      </p>
      <div className="p-4 border rounded-md bg-gray-50 max-h-40 overflow-y-auto">
        <p className="text-sm text-gray-700">
          <strong>Klausul Penting:</strong>
          <br />
          1. Vendor setuju untuk menyediakan barang/jasa sesuai dengan spesifikasi yang tercantum dalam PO terkait.
          <br />
          2. Pembayaran akan diproses dalam waktu 30 hari (T+30) setelah faktur yang sah diterima.
          <br />
          3. Keterlambatan pengiriman akan dikenakan denda sebesar 1% per hari dari nilai PO.
          <br />
          4. Perjanjian ini berlaku hingga tanggal berakhir yang disebutkan.
        </p>
      </div>
      <div className="flex items-start">
        <input
          id="agree-checkbox"
          type="checkbox"
          checked={isChecked}
          onChange={e => setIsChecked(e.target.checked)}
          className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500 mt-1"
        />
        <label htmlFor="agree-checkbox" className="ml-2 block text-sm text-gray-800">
          Saya telah membaca, memahami, dan setuju untuk terikat oleh syarat dan ketentuan perjanjian ini.
        </label>
      </div>
      <div className="flex justify-end space-x-3 pt-4">
        <button
          onClick={onClose}
          className="px-4 py-2 bg-white text-gray-700 border border-gray-300 rounded-md shadow-sm text-sm font-medium hover:bg-gray-50"
        >
          Batal
        </button>
        <button
          onClick={onSign}
          disabled={!isChecked}
          className="px-4 py-2 bg-blue-600 text-white rounded-md shadow-sm text-sm font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Tanda Tangan & Setujui
        </button>
      </div>
    </div>
  );
};

const SubmitInvoiceModal = ({ po, onSubmit, onClose }) => {
  return (
    <div className="space-y-4">
      <p className="text-gray-600">
        Anda akan mengajukan faktur untuk Purchase Order:
      </p>
      <div className="p-4 border rounded-md bg-gray-50">
        <p className="text-sm text-gray-700"><strong>ID PO:</strong> {po.id}</p>
        <p className="text-sm text-gray-700"><strong>Barang/Jasa:</strong> {po.item}</p>
        <p className="text-sm text-gray-700"><strong>Jumlah:</strong> <span className="font-semibold text-gray-900">{formatRupiah(po.amount)}</span></p>
      </div>
      <p className="text-sm text-gray-500">
        Pastikan semua detail sudah benar. Faktur akan diajukan dengan jumlah yang tertera di PO.
      </p>
      <div className="flex justify-end space-x-3 pt-4">
        <button
          onClick={onClose}
          className="px-4 py-2 bg-white text-gray-700 border border-gray-300 rounded-md shadow-sm text-sm font-medium hover:bg-gray-50"
        >
          Batal
        </button>
        <button
          onClick={onSubmit}
          className="px-4 py-2 bg-blue-600 text-white rounded-md shadow-sm text-sm font-medium hover:bg-blue-700"
        >
          Ajukan Faktur
        </button>
      </div>
    </div>
  );
};


// --- Main App Component ---

export default function App() {
  // --- State ---
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(window.innerWidth >= 768);
  const [isLoading, setIsLoading] = useState(true);
  
  // Data State
  const [agreements, setAgreements] = useState([]);
  const [purchaseOrders, setPurchaseOrders] = useState([]);
  const [invoices, setInvoices] = useState([]);

  // UI State
  const [notifications, setNotifications] = useState([]);
  const [modal, setModal] = useState({ isOpen: false, type: null, data: null });

  // --- Effects ---

  // Efek untuk memuat data awal (simulasi)
  useEffect(() => {
    setIsLoading(true);
    const timer = setTimeout(() => {
      setAgreements(INITIAL_AGREEMENTS);
      setPurchaseOrders(INITIAL_PURCHASE_ORDERS);
      setInvoices(INITIAL_INVOICES);
      setIsLoading(false);
    }, 1500); // Simulasi loading 1.5 detik
    return () => clearTimeout(timer);
  }, []);

  // Efek untuk menyesuaikan sidebar saat ukuran window berubah
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) {
        setIsSidebarOpen(true);
      } else {
        setIsSidebarOpen(false);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // --- Handlers ---

  const addNotification = (message, type = 'success') => {
    const id = Date.now();
    setNotifications(prev => [...prev, { id, message, type }]);
  };

  const removeNotification = useCallback((id) => {
    setNotifications(prev => prev.filter(notif => notif.id !== id));
  }, []);

  const closeModal = () => {
    setModal({ isOpen: false, type: null, data: null });
  };

  // Handler Aksi Perjanjian
  const handleSignAgreementRequest = (agreement) => {
    setModal({ isOpen: true, type: 'signAgreement', data: agreement });
  };

  const handleSignAgreement = () => {
    const { id } = modal.data;
    setAgreements(prev =>
      prev.map(ag =>
        ag.id === id ? { ...ag, status: 'Aktif' } : ag
      )
    );
    closeModal();
    addNotification('Perjanjian berhasil ditandatangani.');
  };

  // Handler Aksi PO
  const handleConfirmPO = (poId) => {
    setPurchaseOrders(prev =>
      prev.map(po =>
        po.id === poId ? { ...po, status: 'Dikonfirmasi' } : po
      )
    );
    addNotification('Purchase Order berhasil dikonfirmasi.');
  };

  const handleSubmitInvoiceRequest = (po) => {
    setModal({ isOpen: true, type: 'submitInvoice', data: po });
  };

  const handleSubmitInvoice = () => {
    const po = modal.data;
    const newInvoice = {
      id: `INV-${Date.now().toString().slice(-3)}`,
      poId: po.id,
      amount: po.amount,
      status: 'Diproses',
    };
    
    // Tambah faktur baru
    setInvoices(prev => [newInvoice, ...prev]);
    
    // Ubah status PO menjadi 'Selesai'
    setPurchaseOrders(prev =>
      prev.map(p =>
        p.id === po.id ? { ...p, status: 'Selesai' } : p
      )
    );
    
    closeModal();
    addNotification('Faktur baru berhasil diajukan.');
  };

  // Handler Simulasi PO Baru
  const handleSimulatePO = () => {
    const randomAmount = Math.floor(Math.random() * (200 - 10) + 10) * 1000000;
    const newPO = {
      id: `PO-${Date.now().toString().slice(-4)}`,
      agreementId: 'A-001', // Asumsi dari perjanjian yang ada
      item: 'Jasa/Barang Acak (Simulasi)',
      amount: randomAmount,
      status: 'Baru',
    };
    setPurchaseOrders(prev => [newPO, ...prev]);
    addNotification('PO baru dari perusahaan telah diterima.');
  };

  // --- Memoized Data (Data turunan) ---

  const dashboardStats = useMemo(() => {
    return {
      activeAgreements: agreements.filter(a => a.status === 'Aktif').length,
      newPOs: purchaseOrders.filter(po => po.status === 'Baru').length,
      processingInvoices: invoices.filter(i => i.status === 'Diproses').length,
      paidInvoices: invoices.filter(i => i.status === 'Lunas').length,
    };
  }, [agreements, purchaseOrders, invoices]);

  const dashboardTasks = useMemo(() => {
    const tasks = [];
    const now = new Date();
    
    // 1. Perjanjian menunggu tanda tangan
    agreements
      .filter(a => a.status === 'Menunggu Tanda Tangan Vendor')
      .forEach(a => tasks.push({ 
        id: `task-ag-${a.id}`, 
        text: `Perjanjian "${a.title}" menunggu tanda tangan Anda.`,
        icon: FileSignature,
        color: 'bg-yellow-500'
      }));
      
    // 2. Perjanjian akan berakhir (dalam 30 hari)
    agreements
      .filter(a => {
        const endDate = new Date(a.endDate);
        const diffTime = endDate.getTime() - now.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return a.status === 'Aktif' && diffDays > 0 && diffDays <= 30;
      })
      .forEach(a => tasks.push({ 
        id: `task-exp-${a.id}`, 
        text: `Perjanjian "${a.title}" akan berakhir dalam ${Math.ceil((new Date(a.endDate).getTime() - now.getTime()) / (1000 * 60 * 60 * 24))} hari.`,
        icon: CalendarOff,
        color: 'bg-red-500'
      }));

    // 3. PO baru menunggu konfirmasi
    purchaseOrders
      .filter(po => po.status === 'Baru')
      .forEach(po => tasks.push({ 
        id: `task-po-${po.id}`, 
        text: `PO Baru (${po.id}) sebesar ${formatRupiah(po.amount)} menunggu konfirmasi.`,
        icon: Inbox,
        color: 'bg-blue-500'
      }));

    return tasks;
  }, [agreements, purchaseOrders]);

  const currentPageTitle = useMemo(() => {
    switch (currentPage) {
      case 'dashboard': return 'Dashboard';
      case 'perjanjian': return 'Manajemen Perjanjian';
      case 'po': return 'Purchase Orders';
      case 'faktur': return 'Riwayat Faktur';
      default: return 'Portal Vendor';
    }
  }, [currentPage]);

  // --- Render ---

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <Dashboard stats={dashboardStats} tasks={dashboardTasks} isLoading={isLoading} />;
      case 'perjanjian':
        return <PerjanjianPage agreements={agreements} isLoading={isLoading} onSignRequest={handleSignAgreementRequest} />;
      case 'po':
        return (
          <PurchaseOrderPage
            purchaseOrders={purchaseOrders}
            agreements={agreements}
            isLoading={isLoading}
            onConfirm={handleConfirmPO}
            onSubmitInvoiceRequest={handleSubmitInvoiceRequest}
            onSimulatePO={handleSimulatePO}
          />
        );
      case 'faktur':
        return <FakturPage invoices={invoices} isLoading={isLoading} />;
      default:
        return <Dashboard stats={dashboardStats} tasks={dashboardTasks} isLoading={isLoading} />;
    }
  };

  const renderModalContent = () => {
    if (!modal.isOpen) return null;
    
    switch (modal.type) {
      case 'signAgreement':
        return (
          <SignAgreementModal
            agreement={modal.data}
            onSign={handleSignAgreement}
            onClose={closeModal}
          />
        );
      case 'submitInvoice':
        return (
          <SubmitInvoiceModal
            po={modal.data}
            onSubmit={handleSubmitInvoice}
            onClose={closeModal}
          />
        );
      default:
        return null;
    }
  };

  return (
    <>
      <div className="flex h-screen bg-gray-100 font-inter">
        {/* CSS untuk animasi modal */}
        <style>{`
          @keyframes modal-in {
            from { transform: scale(0.9); opacity: 0; }
            to { transform: scale(1); opacity: 1; }
          }
          .animate-modal-in {
            animation: modal-in 0.2s ease-out forwards;
          }
          body { font-family: 'Inter', sans-serif; }
        `}</style>
        
        <Sidebar 
          currentPage={currentPage}
          setCurrentPage={setCurrentPage}
          isSidebarOpen={isSidebarOpen}
          setIsSidebarOpen={setIsSidebarOpen}
        />
        
        <div className="flex-1 flex flex-col overflow-hidden">
          <Header 
            toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
            currentPageTitle={currentPageTitle}
          />
          <main className="flex-1 overflow-x-hidden overflow-y-auto p-6 md:p-8">
            {renderPage()}
          </main>
        </div>
      </div>
      
      {/* Host Notifikasi */}
      <NotificationHost 
        notifications={notifications}
        removeNotification={removeNotification}
      />
      
      {/* Modal Global */}
      <Modal
        isOpen={modal.isOpen}
        onClose={closeModal}
        title={
          modal.type === 'signAgreement' ? 'Tinjau & Tanda Tangan Perjanjian' :
          modal.type === 'submitInvoice' ? 'Ajukan Faktur Baru' : ''
        }
      >
        {renderModalContent()}
      </Modal>
    </>
  );
}

