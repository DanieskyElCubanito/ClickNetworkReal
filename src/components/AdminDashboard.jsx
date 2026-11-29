import { useState, useEffect, useRef } from 'react';
import toast, { Toaster } from 'react-hot-toast';
import WebApp from '@twa-dev/sdk';

const goldBorder = '1px solid rgba(212, 175, 122, 0.35)';
const champagneGrad = 'linear-gradient(135deg, #E2C290 0%, #B88E56 100%)';
const slateCard = 'linear-gradient(145deg, #141D26 0%, #1B2632 100%)';

const isCupWithdrawal = (w) => {
  const addr = String(w?.wallet_address || '').trim();
  return w?.method === 'cup' || /^[56]\d{7}$/.test(addr) || /^\d{16}$/.test(addr);
};

const Icons = {
  shield: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#E2C290" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>,
  search: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#0E151C" strokeWidth="2.5"><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>,
  ban: <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" strokeWidth="2"><circle cx="12" cy="12" r="10" /><line x1="4.93" y1="4.93" x2="19.07" y2="19.07" /></svg>,
  restore: <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#E2C290" strokeWidth="2"><polyline points="1 4 1 10 7 10" /><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" /></svg>,
  trash: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /></svg>,
  refresh: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#D4AF7A" strokeWidth="2"><polyline points="23 4 23 10 17 10" /><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" /></svg>,
  wallet: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#E2C290" strokeWidth="2"><path d="M21 12V7H5a2 2 0 0 1 0-4h14v4" /><path d="M3 5v14a2 2 0 0 0 2 2h16v-5" /><path d="M18 12a2 2 0 0 0 0 4h4v-4Z" /></svg>,
  lock: <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#E2C290" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></svg>,
  check: <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#0E151C" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>,
  cross: <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>,
  trophy: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#E2C290" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M8 21h8" /><path d="M12 17v4" /><path d="M7 4h10" /><path d="M17 4v8a5 5 0 0 1-10 0V4" /><path d="M7 4H4v3a2 2 0 0 0 2 2h1" /><path d="M17 4h3v3a2 2 0 0 1-2 2h-1" /></svg>,
  rocket: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#E2C290" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z" /><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z" /><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0" /><path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5" /></svg>
};

const ui = {
  wrapper: {
    minHeight: '100vh',
    background: '#0B1117',
    color: '#F3F4F6',
    padding: '16px 14px 36px 14px',
    boxSizing: 'border-box'
  },
  card: {
    background: slateCard,
    border: goldBorder,
    borderRadius: '18px',
    padding: '18px',
    marginBottom: '14px',
    boxShadow: '0 8px 24px rgba(11, 17, 23, 0.45), inset 0 1px 0 rgba(226, 194, 144, 0.14)'
  },
  subBox: {
    background: '#0E151C',
    border: goldBorder,
    borderRadius: '14px',
    padding: '12px',
    marginBottom: '12px'
  },
  input: {
    width: '100%',
    background: '#0E151C',
    border: goldBorder,
    borderRadius: '12px',
    padding: '11px 13px',
    color: '#F3F4F6',
    fontSize: '13px',
    outline: 'none',
    marginBottom: '10px',
    boxSizing: 'border-box',
    fontWeight: '600'
  },
  btn: {
    width: '100%',
    background: champagneGrad,
    color: '#0E151C',
    fontWeight: '800',
    padding: '12px 14px',
    border: '1px solid rgba(226, 194, 144, 0.65)',
    borderRadius: '12px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    textTransform: 'uppercase',
    fontSize: '12px',
    letterSpacing: '0.5px'
  },
  btnDark: {
    width: '100%',
    background: '#0E151C',
    color: '#F3F4F6',
    fontWeight: '800',
    padding: '11px 14px',
    border: goldBorder,
    borderRadius: '12px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    textTransform: 'uppercase',
    fontSize: '12px',
    letterSpacing: '0.4px'
  },
  label: {
    fontSize: '10px',
    color: '#94A3B8',
    fontWeight: '800',
    textTransform: 'uppercase',
    marginBottom: '5px',
    display: 'block',
    letterSpacing: '0.5px'
  }
};

export default function AdminDashboard({ onExitAdmin }) {
  const [stats, setStats] = useState({ users: 0, tasks: 0 });
  const [searchId, setSearchId] = useState('');
  const [foundUser, setFoundUser] = useState(null);

  const [newBalance, setNewBalance] = useState('');
  const [newDepositBalance, setNewDepositBalance] = useState('');
  const [sorteoAmount, setSorteoAmount] = useState('');

  const [allTasks, setAllTasks] = useState([]);
  const [loadingTasks, setLoadingTasks] = useState(false);

  const [sysConfig, setSysConfig] = useState({
    master_wallet_gram: '',
    master_wallet_usdt_bep20: '',
    min_withdrawal: 0.50,
    cup_rate: 1000,
    ref_percent: 20,
    ref_bonus_gemas: 5,
    mandatory_channel_1: '',
    mandatory_channel_2: '',
    payment_channel_id: ''
  });

  const [minWithdrawalTGM, setMinWithdrawalTGM] = useState('500');
  const [cupRateInput, setCupRateInput] = useState('1000');
  const [refPercent, setRefPercent] = useState('20');
  const [refBonusTGM, setRefBonusTGM] = useState('5');
  const [savingConfig, setSavingConfig] = useState(false);

  const [pendingWithdrawals, setPendingWithdrawals] = useState([]);
  const [loadingWithdrawals, setLoadingWithdrawals] = useState(false);
  const [approvingId, setApprovingId] = useState(null);
  const [cupProof, setCupProof] = useState({ base64: '', fileName: '', preview: '' });
  const proofInputRef = useRef(null);

  const [activeEvent, setActiveEvent] = useState(null);
  const [loadingEvent, setLoadingEvent] = useState(false);
  const [eventTitle, setEventTitle] = useState('Temporada Clasificatoria VIP');
  const [eventType, setEventType] = useState('referral');
  const [eventDays, setEventDays] = useState(7);
  const [prize1, setPrize1] = useState('15 TON');
  const [prize2, setPrize2] = useState('10 TON');
  const [prize3, setPrize3] = useState('5 TON');
  const [pastEvents, setPastEvents] = useState([]);
  const [loadingPast, setLoadingPast] = useState(false);

  const [masterTaskTitle, setMasterTaskTitle] = useState('');
  const [masterTaskUrl, setMasterTaskUrl] = useState('');
  const [masterTaskType, setMasterTaskType] = useState('daily_promo');
  const [masterTaskReward, setMasterTaskReward] = useState('0.001');
  const [isDeployingMaster, setIsDeployingMaster] = useState(false);

  const [bcText, setBcText] = useState('');
  const [bcPhoto, setBcPhoto] = useState('');
  const [bcParse, setBcParse] = useState('');
  const [bcButtons, setBcButtons] = useState([]);
  const [bcSending, setBcSending] = useState(false);
  const [bcProgress, setBcProgress] = useState('');

  const apiHeaders = {
    'Content-Type': 'application/json',
    'X-Telegram-Init-Data': WebApp.initData || ''
  };

  useEffect(() => {
    loadStats();
    loadAllTasks();
    loadSysConfig();
    loadPendingWithdrawals();
    loadActiveEvent();
    loadPastEvents();
  }, []);

  const loadStats = async () => {
    try {
      const res = await fetch('/api', { method: 'POST', headers: apiHeaders, body: JSON.stringify({ action: 'admin-stats' }) });
      const data = await res.json();
      if (data.success) setStats(data.stats);
    } catch {}
  };

  const loadAllTasks = async () => {
    setLoadingTasks(true);
    try {
      const res = await fetch('/api', { method: 'POST', headers: apiHeaders, body: JSON.stringify({ action: 'admin-get-all-tasks' }) });
      const data = await res.json();
      if (data.success) setAllTasks(data.tasks || []);
    } catch {} finally {
      setLoadingTasks(false);
    }
  };

  const loadSysConfig = async () => {
    try {
      const res = await fetch('/api', { method: 'POST', headers: apiHeaders, body: JSON.stringify({ action: 'admin-get-config' }) });
      const data = await res.json();
      if (data.success && data.config) {
        setSysConfig((prev) => ({ ...prev, ...data.config }));
        setMinWithdrawalTGM(String((Number(data.config.min_withdrawal ?? 0.5) * 1000).toFixed(0)));
        setCupRateInput(String(Number(data.config.cup_rate || 1000)));
        setRefPercent(String(data.config.ref_percent ?? 20));
        setRefBonusTGM(String(data.config.ref_bonus_gemas ?? 5));
      }
    } catch {}
  };

  const loadPendingWithdrawals = async () => {
    setLoadingWithdrawals(true);
    try {
      const res = await fetch('/api', { method: 'POST', headers: apiHeaders, body: JSON.stringify({ action: 'admin-get-withdrawals' }) });
      const data = await res.json();
      if (data.success) setPendingWithdrawals(data.withdrawals || []);
    } catch {} finally {
      setLoadingWithdrawals(false);
    }
  };

  const handleProofFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) return toast.error('Selecciona una imagen válida (captura del SMS).');
    if (file.size > 6 * 1024 * 1024) return toast.error('La captura no debe superar los 6 MB.');

    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      const base64 = result.includes(',') ? result.split(',')[1] : result;
      setCupProof({ base64, fileName: file.name, preview: result });
    };
    reader.readAsDataURL(file);
  };

  const submitWithdrawalApproval = async (withdrawalId, proofData = null) => {
    const tid = toast.loading('Autorizando extracción...');
    try {
      const res = await fetch('/api', {
        method: 'POST',
        headers: apiHeaders,
        body: JSON.stringify({
          action: 'admin-approve-withdrawal',
          withdrawalId,
          proofImageBase64: proofData?.base64 || null,
          proofFileName: proofData?.fileName || 'comprobante_pagosmovil.jpg'
        })
      });
      const data = await res.json();
      if (data.success) {
        toast.success('Extracción autorizada y notificada', { id: tid });
        setApprovingId(null);
        setCupProof({ base64: '', fileName: '', preview: '' });
        loadPendingWithdrawals();
      } else {
        throw new Error(data.error);
      }
    } catch (err) {
      toast.error(err.message || 'Error al procesar la extracción.', { id: tid });
    }
  };

  const handleApproveWithdrawal = async (w) => {
    if (isCupWithdrawal(w)) {
      setApprovingId(w.id);
      setCupProof({ base64: '', fileName: '', preview: '' });
      return;
    }
    if (!window.confirm('¿Confirmas la liquidación de estos activos hacia la billetera del usuario?')) return;
    await submitWithdrawalApproval(w.id, null);
  };

  const handleConfirmCupApproval = async (withdrawalId) => {
    if (!cupProof.base64) {
      return toast.error('Adjunta la captura de pantalla del SMS de Pagos Móvil para aprobar.');
    }
    await submitWithdrawalApproval(withdrawalId, cupProof);
  };

  const handleRejectWithdrawal = async (withdrawalId) => {
    const reason = window.prompt('Motivo de la retención (visible para el jugador):');
    if (reason === null) return;
    const tid = toast.loading('Aplicando retención...');
    try {
      const res = await fetch('/api', { method: 'POST', headers: apiHeaders, body: JSON.stringify({ action: 'admin-reject-withdrawal', withdrawalId, reason }) });
      const data = await res.json();
      if (data.success) {
        toast.success('Extracción denegada. Fondos reembolsados.', { id: tid });
        if (approvingId === withdrawalId) setApprovingId(null);
        loadPendingWithdrawals();
      } else {
        throw new Error(data.error);
      }
    } catch (err) {
      toast.error(err.message || 'Error al denegar.', { id: tid });
    }
  };

  const handleSaveConfig = async () => {
    if (!minWithdrawalTGM || Number(minWithdrawalTGM) <= 0) return toast.error('Ingresa un mínimo de retiro válido.');
    const rateNum = Number(cupRateInput);
    if (!Number.isFinite(rateNum) || rateNum <= 0) return toast.error('Ingresa una tasa CUP válida.');

    const usdtMin = Number(minWithdrawalTGM) / 1000;
    const tid = toast.loading('Asegurando coordenadas maestras...');
    setSavingConfig(true);
    try {
      const res = await fetch('/api', {
        method: 'POST',
        headers: apiHeaders,
        body: JSON.stringify({
          action: 'admin-update-config',
          config: {
            ...sysConfig,
            min_withdrawal: usdtMin,
            cup_rate: rateNum,
            ref_percent: Number(refPercent),
            ref_bonus_gemas: Number(refBonusTGM)
          }
        })
      });
      const data = await res.json();
      if (data.success) toast.success('Configuración del Sistema actualizada', { id: tid });
      else throw new Error(data.error);
    } catch {
      toast.error('Error de sincronización', { id: tid });
    }
    setSavingConfig(false);
  };

  const handleDeleteTask = async (taskId) => {
    if (!window.confirm('¿Seguro que deseas purgar esta misión del radar? El capital restante volverá a la bóveda del creador.')) return;
    const tid = toast.loading('Ejecutando eliminación táctica...');
    try {
      const res = await fetch('/api', { method: 'POST', headers: apiHeaders, body: JSON.stringify({ action: 'delete-task', taskId, isAdminAction: true }) });
      const data = await res.json();
      if (data.success) {
        toast.success('Misión eliminada permanentemente', { id: tid });
        loadAllTasks();
        loadStats();
      } else {
        throw new Error(data.error);
      }
    } catch (err) {
      toast.error(err.message || 'Error al purgar misión.', { id: tid });
    }
  };

  const handleSearchUser = async () => {
    if (!searchId) return toast.error('Introduce un ID de jugador');
    const tid = toast.loading('Rastreando jugador...');
    try {
      const res = await fetch('/api', { method: 'POST', headers: apiHeaders, body: JSON.stringify({ action: 'admin-search-user', targetId: searchId }) });
      const data = await res.json();
      if (data.success && data.user) {
        setFoundUser(data.user);
        setNewBalance(data.user.balance ?? 0);
        setNewDepositBalance(data.user.deposit_balance ?? 0);
        toast.success('Jugador localizado en la base de datos', { id: tid });
      } else {
        toast.error('Jugador no encontrado', { id: tid });
        setFoundUser(null);
      }
    } catch {
      toast.error('Error en la red de búsqueda', { id: tid });
    }
  };

  const handleUpdateBalance = async () => {
    if (!foundUser) return;
    const tid = toast.loading('Alterando balance del saco...');
    try {
      const res = await fetch('/api', { method: 'POST', headers: apiHeaders, body: JSON.stringify({ action: 'admin-update-user', targetId: foundUser.id, update: { balance: Number(newBalance) } }) });
      const data = await res.json();
      if (data.success) {
        toast.success('Saldo $TGM actualizado', { id: tid });
        setFoundUser((prev) => ({ ...prev, balance: Number(newBalance) }));
      } else throw new Error();
    } catch {
      toast.error('Error en la alteración', { id: tid });
    }
  };

  const handleUpdateDepositBalance = async () => {
    if (!foundUser) return;
    const tid = toast.loading('Actualizando Bóveda Táctica...');
    try {
      const res = await fetch('/api', { method: 'POST', headers: apiHeaders, body: JSON.stringify({ action: 'admin-update-user', targetId: foundUser.id, update: { deposit_balance: Number(newDepositBalance) } }) });
      const data = await res.json();
      if (data.success) {
        toast.success('Bóveda de Créditos actualizada', { id: tid });
        setFoundUser((prev) => ({ ...prev, deposit_balance: Number(newDepositBalance) }));
      } else throw new Error();
    } catch {
      toast.error('Error al inyectar fondos', { id: tid });
    }
  };

  const handleSendSorteo = async () => {
    if (!foundUser) return;
    if (!sorteoAmount || Number(sorteoAmount) <= 0) return toast.error('Ingresa una cantidad válida de $TGM.');

    const tid = toast.loading('Acreditando premio y guardando en el historial...');
    try {
      const res = await fetch('/api', {
        method: 'POST',
        headers: apiHeaders,
        body: JSON.stringify({
          action: 'admin-send-sorteo',
          targetId: foundUser.id,
          amount: Number(sorteoAmount)
        })
      });
      const data = await res.json();
      if (data.success) {
        toast.success('¡Premio enviado exitosamente!', { id: tid });
        const addedUsdt = Number(sorteoAmount) / 1000;
        setFoundUser((prev) => ({ ...prev, balance: Number(prev.balance) + addedUsdt }));
        setNewBalance((prev) => Number(prev) + addedUsdt);
        setSorteoAmount('');
      } else {
        throw new Error(data.error);
      }
    } catch (e) {
      toast.error(e.message || 'Error al procesar el sorteo', { id: tid });
    }
  };

  const handleToggleBan = async () => {
    if (!foundUser) return;
    const isBanning = !foundUser.is_banned;
    const tid = toast.loading(isBanning ? 'Aplicando sanción disciplinaria...' : 'Levantando sanción...');
    try {
      const res = await fetch('/api', { method: 'POST', headers: apiHeaders, body: JSON.stringify({ action: 'admin-update-user', targetId: foundUser.id, update: { is_banned: isBanning } }) });
      const data = await res.json();
      if (data.success) {
        toast.success(isBanning ? 'Jugador expulsado de la red' : 'Jugador restaurado en el sistema', { id: tid });
        setFoundUser((prev) => ({ ...prev, is_banned: isBanning }));
      } else throw new Error();
    } catch {
      toast.error('Fallo de comando', { id: tid });
    }
  };

  const loadActiveEvent = async () => {
    setLoadingEvent(true);
    try {
      const res = await fetch('/api', { method: 'POST', headers: apiHeaders, body: JSON.stringify({ action: 'get-active-event' }) });
      const data = await res.json();
      if (data.success && data.activeEvent) setActiveEvent(data.activeEvent);
      else setActiveEvent(null);
    } catch {} finally {
      setLoadingEvent(false);
    }
  };

  const loadPastEvents = async () => {
    setLoadingPast(true);
    try {
      const res = await fetch('/api', { method: 'POST', headers: apiHeaders, body: JSON.stringify({ action: 'admin-get-past-events' }) });
      const data = await res.json();
      if (data.success) setPastEvents(data.pastEvents || []);
    } catch {} finally {
      setLoadingPast(false);
    }
  };

  const handleCreateEvent = async () => {
    if (!eventTitle.trim()) return toast.error('Requiere un título de Temporada.');
    const daysNum = Math.max(1, Number(eventDays) || 7);
    const tid = toast.loading('Iniciando despliegue de temporada...');
    try {
      const startDate = new Date().toISOString();
      const endDate = new Date(Date.now() + daysNum * 86400000).toISOString();

      const res = await fetch('/api', {
        method: 'POST',
        headers: apiHeaders,
        body: JSON.stringify({
          action: 'admin-create-event',
          title: eventTitle.trim(),
          event_type: eventType,
          start_date: startDate,
          end_date: endDate,
          prizes: [prize1, prize2, prize3]
        })
      });
      const data = await res.json();
      if (data.success) {
        toast.success('¡Temporada clasificatoria activada!', { id: tid });
        await loadActiveEvent();
      } else {
        throw new Error(data.error);
      }
    } catch (e) {
      toast.error(e.message || 'Error de inicialización', { id: tid });
    }
  };

  const handleManageEvent = async (newStatus) => {
    if (!activeEvent) return;
    const confirmMsg = newStatus === 'deleted'
      ? '¿Purgar la temporada actual sin dejar rastro?'
      : '¿Cerrar el ciclo de temporada y registrar a los campeones?';
    if (!window.confirm(confirmMsg)) return;

    const tid = toast.loading('Sobreescribiendo protocolos de temporada...');
    try {
      const res = await fetch('/api', {
        method: 'POST',
        headers: apiHeaders,
        body: JSON.stringify({ action: 'admin-manage-event', eventId: String(activeEvent.id), newStatus })
      });
      const data = await res.json();
      if (data.success) {
        toast.success('Temporada actualizada con éxito', { id: tid });
        loadActiveEvent();
        loadPastEvents();
      } else {
        throw new Error(data.error);
      }
    } catch (e) {
      toast.error(e.message || 'Fallo en sobreescritura', { id: tid });
    }
  };

  const handleDeployMasterTask = async () => {
    if (!masterTaskTitle.trim() || !masterTaskUrl.trim()) return toast.error('Completa el título y la URL objetivo.');
    if (!masterTaskReward || Number(masterTaskReward) <= 0) return toast.error('Asigna una recompensa válida en USDT.');

    if (masterTaskType === 'partner' || masterTaskType === 'daily_channel') {
      if (!masterTaskUrl.includes('t.me/') && !masterTaskUrl.startsWith('@')) {
        return toast.error('Enlace inválido. Debe ser un canal de Telegram (ej. @MiCanal o https://t.me/MiCanal).');
      }
    }

    const tid = toast.loading('Desplegando misión maestra global...');
    setIsDeployingMaster(true);
    try {
      const res = await fetch('/api', {
        method: 'POST',
        headers: apiHeaders,
        body: JSON.stringify({
          action: 'admin-create-master-task',
          title: masterTaskTitle,
          url: masterTaskUrl,
          type: masterTaskType,
          reward: masterTaskReward
        })
      });
      const data = await res.json();

      if (data.success) {
        toast.success(`¡Misión ${masterTaskType.toUpperCase()} activada!`, { id: tid });
        setMasterTaskTitle('');
        setMasterTaskUrl('');
        loadAllTasks();
      } else {
        throw new Error(data.error);
      }
    } catch (err) {
      toast.error(err.message || 'Error al desplegar la misión.', { id: tid });
    } finally {
      setIsDeployingMaster(false);
    }
  };

  const addBcButton = () => setBcButtons((prev) => (prev.length >= 3 ? prev : [...prev, { text: '', url: '', style: '' }]));
  const updateBcButton = (i, field, value) => setBcButtons((prev) => prev.map((b, idx) => (idx === i ? { ...b, [field]: value } : b)));
  const removeBcButton = (i) => setBcButtons((prev) => prev.filter((_, idx) => idx !== i));

  const handleBroadcast = async () => {
    const text = bcText.trim();
    const photo = bcPhoto.trim();
    if (!text && !photo) return toast.error('Escribe un mensaje o pon una foto.');
    if (photo && !/^https:\/\//.test(photo)) return toast.error('La foto debe ser una URL que empiece por https://');
    const buttons = bcButtons
      .map((b) => ({ text: b.text.trim(), url: b.url.trim(), style: b.style || '' }))
      .filter((b) => b.text || b.url);
    if (buttons.some((b) => !b.text || !/^https:\/\//.test(b.url))) return toast.error('Cada botón necesita texto y una URL que empiece por https://');
    if (!window.confirm('¿Enviar este mensaje a TODOS los jugadores? No se puede deshacer.')) return;

    setBcSending(true);
    let offset = 0, sent = 0, failed = 0, done = false, guard = 0;
    try {
      while (!done && guard++ < 1000) {
        setBcProgress(`Enviando... ${sent + failed} procesados`);
        const res = await fetch('/api', {
          method: 'POST',
          headers: apiHeaders,
          body: JSON.stringify({ action: 'admin-broadcast', text, photo: photo || null, parseMode: bcParse || null, buttons, offset })
        });
        const data = await res.json();
        if (!data.success) throw new Error(data.error || 'Error en el envío masivo');
        sent += Number(data.sent || 0);
        failed += Number(data.failed || 0);
        offset = Number(data.nextOffset ?? offset);
        done = !!data.done;
      }
      toast.success(`Envío terminado: ${sent} enviados, ${failed} fallidos`);
    } catch (e) {
      toast.error(e.message || 'Error en el envío masivo');
    } finally {
      setBcSending(false);
      setBcProgress('');
    }
  };

  return (
    <div className="fade-in" style={ui.wrapper}>
      <Toaster containerStyle={{ zIndex: 9999999 }} toastOptions={{ style: { background: '#141D26', color: '#F3F4F6', border: goldBorder } }} />

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '18px' }}>
        <div style={{ width: onExitAdmin ? '74px' : '0px' }} />
        <h2 style={{ color: '#F3F4F6', fontWeight: '800', textAlign: 'center', margin: 0, textTransform: 'uppercase', letterSpacing: '1px', fontSize: '18px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
          {Icons.shield} Comando Central
        </h2>
        {typeof onExitAdmin === 'function' ? (
          <button type="button" onClick={onExitAdmin} style={{ ...ui.btnDark, width: 'auto', padding: '7px 10px', fontSize: '10px', color: '#E2C290' }}>
            App
          </button>
        ) : (
          <div style={{ width: '0px' }} />
        )}
      </div>

      <div style={{ display: 'flex', gap: '10px', marginBottom: '14px' }}>
        <div style={{ ...ui.card, flex: 1, textAlign: 'center', marginBottom: 0, padding: '14px 10px' }}>
          <div style={{ fontSize: '22px', fontWeight: '900', color: '#E2C290' }}>{stats.users}</div>
          <div style={{ fontSize: '10px', color: '#94A3B8', fontWeight: '800', marginTop: '3px' }}>JUGADORES</div>
        </div>
        <div style={{ ...ui.card, flex: 1, textAlign: 'center', marginBottom: 0, padding: '14px 10px' }}>
          <div style={{ fontSize: '22px', fontWeight: '900', color: '#F3F4F6' }}>{stats.tasks}</div>
          <div style={{ fontSize: '10px', color: '#94A3B8', fontWeight: '800', marginTop: '3px' }}>MISIONES</div>
        </div>
      </div>

      {/* PANEL DE RETIROS PENDIENTES (CON COMPROBANTE CUP) */}
      <div style={ui.card}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
          <h3 style={{ margin: 0, fontSize: '15px', fontWeight: '800', color: '#F3F4F6' }}>Extracciones en Cola</h3>
          <button type="button" onClick={loadPendingWithdrawals} style={{ background: '#0E151C', border: goldBorder, borderRadius: '9px', padding: '6px', cursor: 'pointer', display: 'inline-flex' }}>
            {Icons.refresh}
          </button>
        </div>

        <input
          ref={proofInputRef}
          type="file"
          accept="image/*"
          style={{ display: 'none' }}
          onChange={handleProofFileChange}
        />

        {loadingWithdrawals ? (
          <div style={{ textAlign: 'center', fontSize: '12px', color: '#94A3B8' }}>Rastreando peticiones...</div>
        ) : pendingWithdrawals.length === 0 ? (
          <div style={{ textAlign: 'center', fontSize: '12px', color: '#94A3B8' }}>No hay solicitudes pendientes.</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '420px', overflowY: 'auto' }}>
            {pendingWithdrawals.map((w) => {
              const isCup = isCupWithdrawal(w);
              const isApprovingThis = approvingId === w.id;
              return (
                <div key={w.id} style={ui.subBox}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                    <span style={{ fontSize: '12px', color: '#F3F4F6', fontWeight: '800' }}>
                      ID: {w.user_id} · <span style={{ color: '#E2C290' }}>{isCup ? 'CUP' : (w.method || 'TON').toUpperCase()}</span>
                    </span>
                    <span style={{ fontSize: '13px', color: '#E2C290', fontWeight: '900' }}>
                      {isCup && w.net_cup != null ? `${Number(w.net_cup).toFixed(2)} CUP` : `${w.amount} USDT`}
                    </span>
                  </div>
                  <div style={{ fontSize: '11px', color: '#94A3B8', marginBottom: '10px', wordBreak: 'break-all' }}>
                    Destino: <strong style={{ color: '#F3F4F6' }}>{w.wallet_address}</strong>
                  </div>

                  {isApprovingThis && isCup ? (
                    <div style={{ background: '#141D26', border: goldBorder, borderRadius: '12px', padding: '10px', marginBottom: '10px' }}>
                      <div style={{ fontSize: '11px', fontWeight: '800', color: '#E2C290', marginBottom: '8px' }}>
                        CAPTURA SMS PAGOS MÓVIL
                      </div>
                      {cupProof.preview && (
                        <img
                          src={cupProof.preview}
                          alt="Comprobante"
                          style={{ width: '100%', maxHeight: '160px', objectFit: 'contain', borderRadius: '8px', marginBottom: '8px', border: goldBorder }}
                        />
                      )}
                      <div style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
                        <button type="button" onClick={() => proofInputRef.current?.click()} style={{ ...ui.btnDark, flex: 1, padding: '8px', fontSize: '11px' }}>
                          {cupProof.base64 ? 'Cambiar Captura' : 'Adjuntar Captura'}
                        </button>
                        <button type="button" onClick={() => setApprovingId(null)} style={{ ...ui.btnDark, width: 'auto', padding: '8px 12px', fontSize: '11px', color: '#94A3B8' }}>
                          Cancelar
                        </button>
                      </div>
                      <button type="button" onClick={() => handleConfirmCupApproval(w.id)} style={{ ...ui.btn, padding: '10px' }}>
                        Enviar Comprobante y Aprobar
                      </button>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button type="button" onClick={() => handleApproveWithdrawal(w)} style={{ ...ui.btn, flex: 1, padding: '9px' }}>
                        {Icons.check} AUTORIZAR
                      </button>
                      <button type="button" onClick={() => handleRejectWithdrawal(w.id)} style={{ ...ui.btnDark, flex: 1, padding: '9px', color: '#94A3B8' }}>
                        {Icons.cross} DENEGAR
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* CONFIGURACIÓN DE SISTEMA */}
      <div style={ui.card}>
        <h3 style={{ margin: '0 0 14px 0', fontSize: '15px', fontWeight: '800', color: '#F3F4F6', display: 'flex', alignItems: 'center', gap: '6px' }}>
          {Icons.wallet} Configuración del Sistema
        </h3>

        <div style={{ display: 'flex', gap: '10px', marginBottom: '12px' }}>
          <div style={{ flex: 1 }}>
            <span style={ui.label}>MÍNIMO DE RETIRO ($TGM)</span>
            <input
              type="number"
              placeholder="Ej: 500"
              style={{ ...ui.input, textAlign: 'center', marginBottom: 0 }}
              value={minWithdrawalTGM}
              onChange={(e) => setMinWithdrawalTGM(e.target.value)}
            />
          </div>
          <div style={{ flex: 1 }}>
            <span style={ui.label}>TASA CUP (1 USD = CUP)</span>
            <input
              type="number"
              placeholder="1000"
              style={{ ...ui.input, textAlign: 'center', marginBottom: 0, color: '#E2C290' }}
              value={cupRateInput}
              onChange={(e) => setCupRateInput(e.target.value)}
            />
          </div>
        </div>

        <div style={{ display: 'flex', gap: '10px', marginBottom: '14px' }}>
          <div style={{ flex: 1 }}>
            <span style={ui.label}>% COMISIÓN REFERIDOS</span>
            <input
              type="number"
              style={{ ...ui.input, textAlign: 'center', marginBottom: 0 }}
              value={refPercent}
              onChange={(e) => setRefPercent(e.target.value)}
            />
          </div>
          <div style={{ flex: 1 }}>
            <span style={ui.label}>BONO ÚNICO ($TGM)</span>
            <input
              type="number"
              style={{ ...ui.input, textAlign: 'center', marginBottom: 0 }}
              value={refBonusTGM}
              onChange={(e) => setRefBonusTGM(e.target.value)}
            />
          </div>
        </div>

        <div style={ui.subBox}>
          <span style={ui.label}>Canal Obligatorio 1 (URL)</span>
          <input
            type="text"
            placeholder="https://t.me/..."
            style={ui.input}
            value={sysConfig.mandatory_channel_1 || ''}
            onChange={(e) => setSysConfig({ ...sysConfig, mandatory_channel_1: e.target.value })}
          />

          <span style={ui.label}>Canal Obligatorio 2 (URL)</span>
          <input
            type="text"
            placeholder="https://t.me/..."
            style={{ ...ui.input, marginBottom: 0 }}
            value={sysConfig.mandatory_channel_2 || ''}
            onChange={(e) => setSysConfig({ ...sysConfig, mandatory_channel_2: e.target.value })}
          />
        </div>

        <span style={ui.label}>Canal de Notificaciones de Pago (ID o @Username)</span>
        <input
          type="text"
          placeholder="-100... o @CanalPagos"
          style={ui.input}
          value={sysConfig.payment_channel_id || ''}
          onChange={(e) => setSysConfig({ ...sysConfig, payment_channel_id: e.target.value })}
        />

        <span style={ui.label}>Billetera Pública GRAM (Red TON)</span>
        <input
          type="text"
          style={ui.input}
          value={sysConfig.master_wallet_gram || ''}
          onChange={(e) => setSysConfig({ ...sysConfig, master_wallet_gram: e.target.value })}
        />

        <span style={ui.label}>Billetera Pública USDT (Red BEP20)</span>
        <input
          type="text"
          style={ui.input}
          value={sysConfig.master_wallet_usdt_bep20 || ''}
          onChange={(e) => setSysConfig({ ...sysConfig, master_wallet_usdt_bep20: e.target.value })}
        />

        <div style={{ ...ui.subBox, display: 'flex', alignItems: 'center', gap: '8px', fontSize: '11px', color: '#94A3B8' }}>
          {Icons.lock} <span>Las llaves privadas de retiro y gas están protegidas en el entorno.</span>
        </div>

        <button type="button" onClick={handleSaveConfig} disabled={savingConfig} style={ui.btn}>
          {savingConfig ? 'Sincronizando...' : 'GUARDAR CONFIGURACIÓN'}
        </button>
      </div>

      {/* GESTIÓN DE TORNEOS */}
      <div style={ui.card}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
          <h3 style={{ margin: 0, fontSize: '15px', fontWeight: '800', color: '#F3F4F6', display: 'flex', alignItems: 'center', gap: '6px' }}>
            {Icons.trophy} Control de Temporadas
          </h3>
          <button type="button" onClick={loadActiveEvent} style={{ background: '#0E151C', border: goldBorder, borderRadius: '9px', padding: '6px', cursor: 'pointer', display: 'inline-flex' }}>
            {Icons.refresh}
          </button>
        </div>

        {loadingEvent ? (
          <div style={{ textAlign: 'center', fontSize: '12px', color: '#94A3B8' }}>Escaneando radar de eventos...</div>
        ) : activeEvent ? (
          <div style={ui.subBox}>
            <div style={{ textAlign: 'center', marginBottom: '12px' }}>
              <div style={{ color: '#E2C290', fontSize: '10px', fontWeight: '800', letterSpacing: '0.8px' }}>TEMPORADA EN CURSO</div>
              <div style={{ fontSize: '18px', fontWeight: '900', color: '#F3F4F6', marginTop: '4px' }}>{activeEvent.title}</div>
              <div style={{ fontSize: '11px', color: '#94A3B8', marginTop: '4px' }}>
                Modo: <strong style={{ color: '#F3F4F6' }}>{activeEvent.event_type === 'referral' ? 'Reclutar Aliados' : 'Cazar Misiones'}</strong>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-around', marginBottom: '14px', background: '#141D26', padding: '10px', borderRadius: '12px', border: goldBorder }}>
              <div style={{ textAlign: 'center' }}><div>🥇</div><div style={{ fontSize: '11px', fontWeight: '800', color: '#E2C290' }}>{activeEvent.prizes?.[0]}</div></div>
              <div style={{ textAlign: 'center' }}><div>🥈</div><div style={{ fontSize: '11px', fontWeight: '800', color: '#F3F4F6' }}>{activeEvent.prizes?.[1]}</div></div>
              <div style={{ textAlign: 'center' }}><div>🥉</div><div style={{ fontSize: '11px', fontWeight: '800', color: '#D4AF7A' }}>{activeEvent.prizes?.[2]}</div></div>
            </div>

            <div style={{ display: 'flex', gap: '8px' }}>
              <button type="button" onClick={() => handleManageEvent('completed')} style={{ ...ui.btn, flex: 1 }}>
                FINALIZAR
              </button>
              <button type="button" onClick={() => handleManageEvent('deleted')} style={{ ...ui.btnDark, flex: 1, color: '#94A3B8' }}>
                {Icons.trash} ELIMINAR
              </button>
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div>
              <span style={ui.label}>Nombre de la Temporada</span>
              <input type="text" style={{ ...ui.input, marginBottom: 0 }} value={eventTitle} onChange={(e) => setEventTitle(e.target.value)} />
            </div>

            <div style={{ display: 'flex', gap: '8px' }}>
              <div style={{ flex: 2 }}>
                <span style={ui.label}>Modo de Competencia</span>
                <select style={{ ...ui.input, marginBottom: 0 }} value={eventType} onChange={(e) => setEventType(e.target.value)}>
                  <option value="referral">Reclutamiento Masivo</option>
                  <option value="task_completion">Completar Misiones</option>
                </select>
              </div>
              <div style={{ flex: 1 }}>
                <span style={ui.label}>Días</span>
                <input type="number" style={{ ...ui.input, marginBottom: 0, textAlign: 'center' }} value={eventDays} onChange={(e) => setEventDays(e.target.value)} />
              </div>
            </div>

            <div>
              <span style={ui.label}>Premios TOP 3</span>
              <div style={{ display: 'flex', gap: '8px' }}>
                <input type="text" style={{ ...ui.input, marginBottom: 0, textAlign: 'center' }} value={prize1} onChange={(e) => setPrize1(e.target.value)} />
                <input type="text" style={{ ...ui.input, marginBottom: 0, textAlign: 'center' }} value={prize2} onChange={(e) => setPrize2(e.target.value)} />
                <input type="text" style={{ ...ui.input, marginBottom: 0, textAlign: 'center' }} value={prize3} onChange={(e) => setPrize3(e.target.value)} />
              </div>
            </div>

            <button type="button" onClick={handleCreateEvent} style={{ ...ui.btn, marginTop: '4px' }}>
              LANZAR TEMPORADA AHORA
            </button>
          </div>
        )}

        <div style={{ marginTop: '16px', paddingTop: '14px', borderTop: '1px solid rgba(212, 175, 122, 0.2)' }}>
          <div style={{ ...ui.label, marginBottom: '10px' }}>Temporadas Finalizadas</div>
          {loadingPast ? (
            <div style={{ textAlign: 'center', fontSize: '11px', color: '#94A3B8' }}>Cargando historial...</div>
          ) : pastEvents.length === 0 ? (
            <div style={{ textAlign: 'center', fontSize: '11px', color: '#94A3B8' }}>Sin temporadas cerradas aún.</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '220px', overflowY: 'auto' }}>
              {pastEvents.map((ev) => (
                <div key={ev.id} style={ui.subBox}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                    <span style={{ fontSize: '12px', fontWeight: '800', color: '#F3F4F6' }}>{ev.title}</span>
                    <span style={{ fontSize: '10px', color: '#94A3B8' }}>{new Date(ev.end_date).toLocaleDateString()}</span>
                  </div>
                  {(ev.winners || []).map((w, i) => (
                    <div key={i} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#94A3B8' }}>
                      <span>@{w.username} (ID: {w.userId})</span>
                      <strong style={{ color: '#E2C290' }}>{w.score} pts</strong>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* DESPLIEGUE DE TAREAS MAESTRAS */}
      <div style={ui.card}>
        <h3 style={{ margin: '0 0 12px 0', fontSize: '15px', fontWeight: '800', color: '#F3F4F6', display: 'flex', alignItems: 'center', gap: '6px' }}>
          {Icons.rocket} Despliegue de Misiones Maestras
        </h3>

        <span style={ui.label}>Categoría</span>
        <select style={ui.input} value={masterTaskType} onChange={(e) => setMasterTaskType(e.target.value)}>
          <option value="daily_promo">Diaria (Web / YouTube / App)</option>
          <option value="daily_channel">Diaria (Unirse a Canal)</option>
          <option value="partner">Alianza Estratégica</option>
        </select>

        <span style={ui.label}>Título Público</span>
        <input type="text" placeholder="Ej. Check-in Diario" style={ui.input} value={masterTaskTitle} onChange={(e) => setMasterTaskTitle(e.target.value)} />

        <span style={ui.label}>URL Objetivo</span>
        <input type="text" placeholder="https://..." style={ui.input} value={masterTaskUrl} onChange={(e) => setMasterTaskUrl(e.target.value)} />

        <span style={ui.label}>Recompensa en USDT (1.0 = 1,000 $TGM)</span>
        <input type="number" step="0.001" style={ui.input} value={masterTaskReward} onChange={(e) => setMasterTaskReward(e.target.value)} />

        <button type="button" onClick={handleDeployMasterTask} disabled={isDeployingMaster} style={ui.btn}>
          {isDeployingMaster ? 'PROCESANDO...' : 'LANZAR MISIÓN GLOBAL'}
        </button>
      </div>

      {/* ENVÍO MASIVO */}
      <div style={ui.card}>
        <h3 style={{ margin: '0 0 12px 0', fontSize: '15px', fontWeight: '800', color: '#F3F4F6' }}>Envío Masivo a Jugadores</h3>
        <span style={ui.label}>Mensaje</span>
        <textarea rows={3} style={{ ...ui.input, resize: 'vertical', fontFamily: 'inherit' }} value={bcText} onChange={(e) => setBcText(e.target.value)} />

        <span style={ui.label}>Foto (opcional, https://)</span>
        <input type="text" placeholder="https://..." style={ui.input} value={bcPhoto} onChange={(e) => setBcPhoto(e.target.value)} />

        <span style={ui.label}>Formato</span>
        <select style={ui.input} value={bcParse} onChange={(e) => setBcParse(e.target.value)}>
          <option value="">Texto normal</option>
          <option value="HTML">HTML</option>
        </select>

        {bcButtons.map((b, i) => (
          <div key={i} style={ui.subBox}>
            <input type="text" placeholder="Texto del botón" style={ui.input} value={b.text} onChange={(e) => updateBcButton(i, 'text', e.target.value)} />
            <input type="text" placeholder="https://..." style={ui.input} value={b.url} onChange={(e) => updateBcButton(i, 'url', e.target.value)} />
            <button type="button" onClick={() => removeBcButton(i)} style={{ ...ui.btnDark, padding: '8px', fontSize: '11px', color: '#94A3B8' }}>
              Quitar botón
            </button>
          </div>
        ))}

        {bcButtons.length < 3 && (
          <button type="button" onClick={addBcButton} style={{ ...ui.btnDark, marginBottom: '10px' }}>
            + Añadir botón
          </button>
        )}

        {bcProgress && <p style={{ fontSize: '11px', color: '#E2C290', textAlign: 'center', margin: '0 0 8px 0' }}>{bcProgress}</p>}
        <button type="button" onClick={handleBroadcast} disabled={bcSending} style={ui.btn}>
          {bcSending ? 'ENVIANDO...' : 'ENVIAR A TODOS'}
        </button>
      </div>

      {/* BUSCADOR DE USUARIOS Y SORTEOS */}
      <div style={ui.card}>
        <h3 style={{ margin: '0 0 12px 0', fontSize: '15px', fontWeight: '800', color: '#F3F4F6' }}>Control de Jugadores & Sorteos</h3>
        <span style={ui.label}>ID de Usuario</span>
        <div style={{ display: 'flex', gap: '8px', marginBottom: '10px' }}>
          <input type="number" placeholder="Ej. 8968109534" style={{ ...ui.input, marginBottom: 0, flex: 1 }} value={searchId} onChange={(e) => setSearchId(e.target.value)} />
          <button type="button" onClick={handleSearchUser} style={{ ...ui.btn, width: 'auto', padding: '0 16px' }}>{Icons.search}</button>
        </div>

        {foundUser && (
          <div style={ui.subBox}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
              <span style={{ fontSize: '13px', fontWeight: '800', color: '#F3F4F6' }}>@{foundUser.username} (ID: {foundUser.id})</span>
              <span style={{ fontSize: '10px', color: foundUser.is_banned ? '#94A3B8' : '#E2C290', fontWeight: '800' }}>
                {foundUser.is_banned ? 'EXPULSADO' : 'OPERATIVO'}
              </span>
            </div>

            <span style={ui.label}>Bóveda de Créditos (USDT Interno)</span>
            <div style={{ display: 'flex', gap: '8px', marginBottom: '10px' }}>
              <input type="number" step="0.01" style={{ ...ui.input, marginBottom: 0, flex: 1 }} value={newDepositBalance} onChange={(e) => setNewDepositBalance(e.target.value)} />
              <button type="button" onClick={handleUpdateDepositBalance} style={{ ...ui.btn, width: 'auto', padding: '0 14px' }}>Guardar</button>
            </div>

            <span style={ui.label}>Saco de Ganancias (USDT Interno)</span>
            <div style={{ display: 'flex', gap: '8px', marginBottom: '10px' }}>
              <input type="number" step="0.001" style={{ ...ui.input, marginBottom: 0, flex: 1 }} value={newBalance} onChange={(e) => setNewBalance(e.target.value)} />
              <button type="button" onClick={handleUpdateBalance} style={{ ...ui.btn, width: 'auto', padding: '0 14px' }}>Guardar</button>
            </div>

            <span style={ui.label}>Enviar Premio de Sorteo ($TGM)</span>
            <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
              <input type="number" placeholder="Ej: 500" style={{ ...ui.input, marginBottom: 0, flex: 1 }} value={sorteoAmount} onChange={(e) => setSorteoAmount(e.target.value)} />
              <button type="button" onClick={handleSendSorteo} style={{ ...ui.btn, width: 'auto', padding: '0 14px' }}>Enviar</button>
            </div>

            <button type="button" onClick={handleToggleBan} style={ui.btnDark}>
              {foundUser.is_banned ? <>{Icons.restore} RESTAURAR JUGADOR</> : <>{Icons.ban} EXPULSAR JUGADOR</>}
            </button>
          </div>
        )}
      </div>

      {/* AUDITORÍA DE CAMPAÑAS */}
      <div style={ui.card}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
          <h3 style={{ margin: 0, fontSize: '15px', fontWeight: '800', color: '#F3F4F6' }}>Auditoría Global de Misiones</h3>
          <button type="button" onClick={loadAllTasks} style={{ background: '#0E151C', border: goldBorder, borderRadius: '9px', padding: '6px', cursor: 'pointer', display: 'inline-flex' }}>
            {Icons.refresh}
          </button>
        </div>

        {loadingTasks ? (
          <div style={{ textAlign: 'center', fontSize: '12px', color: '#94A3B8' }}>Sincronizando radares...</div>
        ) : allTasks.length === 0 ? (
          <div style={{ textAlign: 'center', fontSize: '12px', color: '#94A3B8' }}>No hay misiones activas.</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '320px', overflowY: 'auto' }}>
            {allTasks.map((task) => (
              <div key={task.id} style={ui.subBox}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                  <strong style={{ fontSize: '12px', color: '#F3F4F6' }}>{task.title}</strong>
                  <span style={{ fontSize: '10px', color: '#E2C290', fontWeight: '800' }}>{String(task.status || '').toUpperCase()}</span>
                </div>
                <div style={{ fontSize: '11px', color: '#94A3B8', marginBottom: '6px', wordBreak: 'break-all' }}>{task.url}</div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '10px', color: '#94A3B8' }}>
                  <span>Creador: {task.creator_id}</span>
                  <span>{task.completions_done}/{task.completions_total}</span>
                </div>
                <div style={{ marginTop: '8px', textAlign: 'right' }}>
                  <button type="button" onClick={() => handleDeleteTask(task.id)} style={{ ...ui.btnDark, width: 'auto', display: 'inline-flex', padding: '6px 10px', fontSize: '11px', color: '#E2C290' }}>
                    {Icons.trash} Eliminar
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
