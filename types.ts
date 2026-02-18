export interface PatientDetails {
  fullName: string;
  birthDate: string;
  medicalRecordNumber: string; // Registro/Prontuário
  phone1: string;
  phone2: string;
  medicalNotes: string; // Histórico Médico
  eye: 'OD' | 'OE';
  
  // Novos campos cirúrgicos
  cataractType: string;
  iolSelected: string;
  dilation: string;
  surgicalObservations: string;
  usesAnticoagulants: boolean; // Usa AAS ou anticoagulante

  // Campo administrativo
  schedulerName: string; // Responsável pelo agendamento
}

export interface AiAnalysisResult {
  riskAssessment: string;
  riskLevel: 'Baixo' | 'Moderado' | 'Alto';
  surgicalPlanSummary: string;
  suggestedDurationMinutes: number;
}

export interface AppointmentSlot {
  id: string;
  date: Date;
  time: string;
  available: boolean;
}

export enum BookingStatus {
  IDLE,
  ANALYZING,
  CONFIRMING,
  SUCCESS,
  ERROR
}