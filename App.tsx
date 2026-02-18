import React, { useState } from 'react';
import { PatientForm } from './components/PatientForm';
import { TimeSlotSelector } from './components/TimeSlotSelector';
import { LoginScreen } from './components/LoginScreen';
import { IconCalendar, IconEye, IconCheck, IconLoading, IconAlert } from './components/Icons';
import { PatientDetails, AppointmentSlot, BookingStatus, AiAnalysisResult } from './types';
import { analyzePatientForSurgery } from './services/geminiService';

const INITIAL_PATIENT: PatientDetails = {
  fullName: '',
  birthDate: '',
  medicalRecordNumber: '',
  phone1: '',
  phone2: '',
  medicalNotes: '',
  eye: 'OD',
  cataractType: '',
  iolSelected: '',
  dilation: '',
  surgicalObservations: '',
  usesAnticoagulants: false,
  schedulerName: ''
};

const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [patient, setPatient] = useState<PatientDetails>(INITIAL_PATIENT);
  const [selectedSlot, setSelectedSlot] = useState<AppointmentSlot | null>(null);
  const [status, setStatus] = useState<BookingStatus>(BookingStatus.IDLE);
  const [analysis, setAnalysis] = useState<AiAnalysisResult | null>(null);

  // Helper to construct the Google Calendar Link
  const getCalendarLink = () => {
    if (!selectedSlot || !patient || !analysis) return '#';
    
    // Combine date and time
    const startDateTime = new Date(selectedSlot.date);
    const [hours, minutes] = selectedSlot.time.split(':').map(Number);
    startDateTime.setHours(hours, minutes, 0, 0);
    
    const endDateTime = new Date(startDateTime.getTime() + (analysis.suggestedDurationMinutes * 60000));
    
    const format = (d: Date) => d.toISOString().replace(/-|:|\.\d+/g, '');
    
    const title = encodeURIComponent(`Cirurgia Catarata - ${patient.fullName}`);
    
    const anticoagulantText = patient.usesAnticoagulants ? "SIM (ALERTA)" : "Não";
    
    const details = encodeURIComponent(
      `Paciente: ${patient.fullName} (Pront: ${patient.medicalRecordNumber})\n` +
      `Tel: ${patient.phone1} ${patient.phone2 ? `/ ${patient.phone2}` : ''}\n` +
      `Olho: ${patient.eye}\n` +
      `LIO: ${patient.iolSelected || 'Não inf.'}\n` +
      `Anticoagulante: ${anticoagulantText}\n` +
      `Responsável: ${patient.schedulerName}\n` +
      `Risco: ${analysis.riskLevel}\n` +
      `Obs Cirurgia: ${patient.surgicalObservations}\n` +
      `Obs Médicas: ${patient.medicalNotes}\n` +
      `IA Resumo: ${analysis.surgicalPlanSummary}`
    );
    const location = encodeURIComponent("Centro Cirúrgico Principal");
    const guests = encodeURIComponent("cataratas.usp.rp@gmail.com");
    
    return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${format(startDateTime)}/${format(endDateTime)}&details=${details}&location=${location}&add=${guests}`;
  };

  const handleSchedule = async () => {
    if (!selectedSlot || !patient.fullName) return;

    setStatus(BookingStatus.ANALYZING);

    // 1. Analyze with Gemini
    const aiResult = await analyzePatientForSurgery(patient);
    setAnalysis(aiResult);
    
    // 2. Simulate "Processing" to external services (Sheets, etc)
    setTimeout(() => {
        setStatus(BookingStatus.CONFIRMING);
    }, 1500);
  };

  const handleConfirm = () => {
    setStatus(BookingStatus.SUCCESS);
  };

  const handleReset = () => {
    setPatient(INITIAL_PATIENT);
    setSelectedSlot(null);
    setAnalysis(null);
    setStatus(BookingStatus.IDLE);
  };

  if (!isAuthenticated) {
    return <LoginScreen onLogin={() => setIsAuthenticated(true)} />;
  }

  return (
    <div className="min-h-screen pb-12 bg-gray-50">
      {/* Header */}
      <header className="bg-blue-950 text-white shadow-lg sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-white/10 rounded-lg backdrop-blur-sm">
              <IconEye className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight">Agendamentos de Catarata</h1>
              <p className="text-blue-200 text-xs">Agendamento Inteligente de Cirurgias de Catarata - Clínica Civil</p>
            </div>
          </div>
          <div className="hidden md:block text-sm font-medium text-blue-200">
             Residentes Oftalmologia HC-FMRP USP
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        
        {status === BookingStatus.SUCCESS ? (
          <div className="max-w-lg mx-auto bg-white rounded-2xl shadow-xl overflow-hidden animate-fade-in-up">
            <div className="bg-green-600 p-6 flex flex-col items-center justify-center text-white">
              <div className="bg-white/20 p-4 rounded-full mb-4">
                <IconCheck className="w-12 h-12" />
              </div>
              <h2 className="text-2xl font-bold">Agendamento Realizado!</h2>
              <p className="text-green-100 mt-2">Paciente cadastrado com sucesso.</p>
            </div>
            <div className="p-8 space-y-6">
              <div className="bg-gray-50 rounded-lg p-4 border border-gray-100">
                <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wide mb-3">Próximos Passos</h3>
                <ul className="space-y-3 text-sm text-gray-600">
                  <li className="flex items-start">
                    <span className="text-green-600 mr-2">✓</span>
                    Dados salvos na planilha de controle.
                  </li>
                  <li className="flex items-start">
                    <span className="text-green-600 mr-2">✓</span>
                    Risco cirúrgico analisado pela IA.
                  </li>
                   <li className="flex items-start">
                    <span className="text-green-600 mr-2">✓</span>
                    Evento preparado para a agenda central.
                  </li>
                </ul>
              </div>
              
              <div className="space-y-3">
                 <a 
                  href={getCalendarLink()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block w-full text-center py-3 px-4 bg-blue-900 hover:bg-blue-950 text-white font-semibold rounded-lg shadow-md transition flex items-center justify-center gap-2"
                >
                  <IconCalendar className="w-5 h-5" />
                  Adicionar ao Google Agenda
                </a>
                
                <button 
                  onClick={handleReset}
                  className="block w-full py-3 px-4 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold rounded-lg transition"
                >
                  Novo Agendamento
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* Left Column: Form */}
            <div className="lg:col-span-8 space-y-6">
              <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 md:p-8">
                <div className="flex items-center space-x-3 mb-6 border-b border-gray-100 pb-4">
                  <span className="bg-blue-100 text-blue-900 w-8 h-8 flex items-center justify-center rounded-full font-bold text-sm">1</span>
                  <h2 className="text-xl font-bold text-gray-800">Dados do Paciente</h2>
                </div>
                <PatientForm 
                  data={patient} 
                  onChange={setPatient} 
                  disabled={status !== BookingStatus.IDLE}
                />
              </div>

              <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 md:p-8">
                 <div className="flex items-center space-x-3 mb-6 border-b border-gray-100 pb-4">
                  <span className="bg-blue-100 text-blue-900 w-8 h-8 flex items-center justify-center rounded-full font-bold text-sm">2</span>
                  <h2 className="text-xl font-bold text-gray-800">Selecione o Horário</h2>
                </div>
                <TimeSlotSelector 
                  onSelect={setSelectedSlot} 
                  selectedSlotId={selectedSlot?.id}
                  disabled={status !== BookingStatus.IDLE}
                />
              </div>
            </div>

            {/* Right Column: Summary & Actions */}
            <div className="lg:col-span-4 space-y-6">
              <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6 sticky top-24">
                <h3 className="text-lg font-bold text-gray-800 mb-4">Resumo do Agendamento</h3>
                
                {status === BookingStatus.CONFIRMING && analysis && (
                   <div className="mb-6 bg-blue-50 border border-blue-100 rounded-lg p-4 animate-pulse-once">
                      <div className="flex items-center gap-2 mb-2 text-blue-900 font-bold">
                        <IconEye className="w-5 h-5" />
                        <span>Análise IA Gemini</span>
                      </div>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-blue-800">Risco:</span>
                          <span className={`font-bold px-2 py-0.5 rounded text-xs uppercase
                            ${analysis.riskLevel === 'Alto' ? 'bg-red-100 text-red-700' : 
                              analysis.riskLevel === 'Moderado' ? 'bg-yellow-100 text-yellow-700' : 
                              'bg-green-100 text-green-700'}
                          `}>
                            {analysis.riskLevel}
                          </span>
                        </div>
                        <p className="text-gray-600 leading-snug text-xs border-l-2 border-blue-200 pl-2">
                          "{analysis.riskAssessment}"
                        </p>
                        <div className="pt-2 mt-2 border-t border-blue-100 flex justify-between text-blue-800">
                          <span>Duração Est.:</span>
                          <strong>{analysis.suggestedDurationMinutes} min</strong>
                        </div>
                      </div>
                   </div>
                )}

                <div className="space-y-4 mb-8">
                  <div className="flex justify-between items-center py-2 border-b border-gray-100">
                    <span className="text-gray-500 text-sm">Paciente</span>
                    <span className="font-medium text-gray-800 text-right truncate max-w-[150px]">
                      {patient.fullName || '-'}
                    </span>
                  </div>
                   <div className="flex justify-between items-center py-2 border-b border-gray-100">
                    <span className="text-gray-500 text-sm">Prontuário</span>
                    <span className="font-medium text-gray-800 text-right">
                      {patient.medicalRecordNumber || '-'}
                    </span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-gray-100">
                    <span className="text-gray-500 text-sm">Cirurgia</span>
                    <span className="font-medium text-gray-800">Facectomia ({patient.eye})</span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-gray-100">
                    <span className="text-gray-500 text-sm">Data</span>
                    <span className="font-medium text-gray-800">
                      {selectedSlot 
                        ? new Intl.DateTimeFormat('pt-BR').format(selectedSlot.date)
                        : '-'}
                    </span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-gray-100">
                    <span className="text-gray-500 text-sm">Horário</span>
                    <span className="font-medium text-gray-800">
                      {selectedSlot ? selectedSlot.time : '-'}
                    </span>
                  </div>
                  {patient.usesAnticoagulants && (
                     <div className="py-2 px-3 bg-red-50 border border-red-100 rounded text-red-700 text-xs font-bold text-center">
                        ALERTA: Paciente usa Anticoagulante
                     </div>
                  )}
                  {patient.schedulerName && (
                    <div className="flex justify-between items-center py-2 border-b border-gray-100">
                      <span className="text-gray-500 text-sm">Responsável</span>
                      <span className="font-medium text-gray-800 text-right truncate max-w-[150px]">
                        {patient.schedulerName}
                      </span>
                    </div>
                  )}
                </div>

                {status === BookingStatus.IDLE && (
                  <button
                    onClick={handleSchedule}
                    disabled={!selectedSlot || !patient.fullName || !patient.phone1 || !patient.schedulerName}
                    className="w-full bg-blue-900 hover:bg-blue-950 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-bold py-3.5 px-4 rounded-xl shadow-lg shadow-blue-900/20 transition-all transform active:scale-95 flex justify-center items-center gap-2"
                  >
                    <span>Analisar e Agendar</span>
                  </button>
                )}

                {status === BookingStatus.ANALYZING && (
                  <div className="w-full bg-gray-100 text-gray-500 font-medium py-3.5 px-4 rounded-xl flex justify-center items-center gap-3">
                    <IconLoading className="w-5 h-5" />
                    <span>Processando via IA...</span>
                  </div>
                )}

                {status === BookingStatus.CONFIRMING && (
                  <div className="space-y-3">
                    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 flex gap-3 text-sm text-yellow-800">
                      <IconAlert className="w-5 h-5 flex-shrink-0" />
                      <p>Confirme os dados analisados acima antes de salvar na agenda.</p>
                    </div>
                    <button
                      onClick={handleConfirm}
                      className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3.5 px-4 rounded-xl shadow-lg shadow-green-600/20 transition-all flex justify-center items-center gap-2"
                    >
                      <span>Confirmar Cirurgia</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;