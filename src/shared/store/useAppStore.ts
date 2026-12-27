import { create } from 'zustand';
import { db } from '../db/schema';
import confetti from 'canvas-confetti';
import { MISSION_AUTOCOMPLETE, MISSION_UNLOCKS, MISSION_ROLES } from '../../data/missionRules';

export type UserRole = 'administratiu' | 'infermeria' | 'metge' | 'DAS' | 'direccio' | 'tcai' | 'laboratori' | 'imatge' | 'farmacia';
export type EducationalMode = 'learning' | 'evaluation' | 'free' | 'project';
export type ProjectLine = 'A' | 'B' | 'C' | 'D' | null;

interface AppState {
  userRole: UserRole;
  currentScore: number;
  activeMissionId: string | null;
  activeLanguage: 'ca' | 'es' | 'en';
  easyReadMode: boolean;
  activePatientNhc: string | null;
  educationalMode: EducationalMode;
  projectLine: ProjectLine;
  isSeeded: boolean;
  studentName: string | null;

  // Actions
  initializeStore: () => Promise<void>;
  setUserRole: (role: UserRole) => Promise<void>;
  addScore: (points: number) => Promise<void>;
  setActiveMissionId: (missionId: string | null) => Promise<void>;
  setLanguage: (lang: 'ca' | 'es' | 'en') => Promise<void>;
  toggleEasyReadMode: () => Promise<void>;
  setActivePatientNhc: (nhc: string | null) => void;
  setEducationalMode: (mode: EducationalMode) => Promise<void>;
  setProjectLine: (line: ProjectLine) => void;
  setIsSeeded: (seeded: boolean) => void;
  setStudentName: (name: string | null) => Promise<void>;
  triggerConfetti: () => void;
  triggerAuditLog: (action: 'READ' | 'CREATE' | 'UPDATE' | 'DELETE' | 'EXPORT' | 'PRINT' | 'ANONYMIZE', resource: string, resourceId: string, details: string) => Promise<void>;
}

export const useAppStore = create<AppState>()((set, get) => ({
  userRole: 'DAS',
  currentScore: 50,
  activeMissionId: 'B1',
  activeLanguage: 'ca',
  easyReadMode: false,
  activePatientNhc: null,
  educationalMode: 'learning',
  projectLine: null,
  isSeeded: false,
  studentName: null,

  initializeStore: async () => {
    try {
      const userRoleSetting = await db.settings.get('userRole');
      const scoreSetting = await db.settings.get('currentScore');
      const missionSetting = await db.settings.get('activeMissionId');
      const langSetting = await db.settings.get('activeLanguage');
      const easyReadSetting = await db.settings.get('easyReadMode');
      const eduSetting = await db.settings.get('educationalMode');
      const savedStudentName = localStorage.getItem('sis_das_student_name');

      set({
        userRole: (userRoleSetting?.value as UserRole) || 'DAS',
        currentScore: scoreSetting ? Number(scoreSetting.value) : 50,
        activeMissionId: missionSetting ? (missionSetting.value as string) : 'B1',
        activeLanguage: (langSetting?.value as 'ca' | 'es' | 'en') || 'ca',
        easyReadMode: easyReadSetting ? Boolean(easyReadSetting.value) : false,
        educationalMode: (eduSetting?.value as EducationalMode) || 'learning',
        studentName: savedStudentName || null,
      });
    } catch (err) {
      console.error('Error loading settings from db:', err);
    }
  },

  setUserRole: async (role: UserRole) => {
    set({ userRole: role });
    await db.settings.put({ key: 'userRole', value: role });
    await get().triggerAuditLog('UPDATE', 'settings', 'userRole', `Usuari canvia rol actiu a: ${role.toUpperCase()}`);
  },

  addScore: async (points: number) => {
    const newScore = get().currentScore + points;
    set({ currentScore: newScore });
    await db.settings.put({ key: 'currentScore', value: newScore });
    get().triggerConfetti();

    // Check achievement unlock conditions based on score
    if (newScore >= 100) {
      await db.achievements.where('id').equals('A2').modify({ desbloquejat: true, dataDesbloqueig: new Date().toISOString() });
    }
    if (newScore >= 300) {
      await db.achievements.where('id').equals('A8').modify({ desbloquejat: true, dataDesbloqueig: new Date().toISOString() });
    }
  },

  setActiveMissionId: async (missionId: string | null) => {
    set({ activeMissionId: missionId });
    await db.settings.put({ key: 'activeMissionId', value: missionId });
    if (missionId) {
      await db.missions.where('id').equals(missionId).modify({ estat: 'activa' });
      await get().triggerAuditLog('READ', 'mission', missionId, `Usuari selecciona missió com activa: ${missionId}`);
    }
  },

  setLanguage: async (lang: 'ca' | 'es' | 'en') => {
    set({ activeLanguage: lang });
    await db.settings.put({ key: 'activeLanguage', value: lang });
  },

  toggleEasyReadMode: async () => {
    const newVal = !get().easyReadMode;
    set({ easyReadMode: newVal });
    await db.settings.put({ key: 'easyReadMode', value: newVal });
  },

  setActivePatientNhc: (nhc: string | null) => {
    set({ activePatientNhc: nhc });
    if (nhc) {
      get().triggerAuditLog('READ', 'patient', nhc, `Obertura de l'Història Clínica Electrònica (HCE) del pacient`);
    }
  },

  setEducationalMode: async (mode: EducationalMode) => {
    set({ educationalMode: mode });
    await db.settings.put({ key: 'educationalMode', value: mode });
    if (mode !== 'project') {
      set({ projectLine: null });
    }
    await get().triggerAuditLog('UPDATE', 'settings', 'educationalMode', `Canvi de mode educatiu de l'aplicació a: ${mode.toUpperCase()}`);
  },

  setProjectLine: (line: ProjectLine) => {
    set({ projectLine: line });
  },

  setIsSeeded: (seeded: boolean) => {
    set({ isSeeded: seeded });
  },

  setStudentName: async (name: string | null) => {
    if (name) {
      localStorage.setItem('sis_das_student_name', name);
    } else {
      localStorage.removeItem('sis_das_student_name');
    }
    set({ studentName: name });
  },

  triggerConfetti: () => {
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 }
    });
  },

  triggerAuditLog: async (
    action: 'READ' | 'CREATE' | 'UPDATE' | 'DELETE' | 'EXPORT' | 'PRINT' | 'ANONYMIZE', 
    resource: string, 
    resourceId: string, 
    details: string
  ) => {
    try {
      const name = get().studentName || 'Dra. Puig (DAS-Blanxart)';
      await db.auditLogs.add({
        timestamp: new Date().toISOString(),
        userId: name,
        action,
        resource,
        resourceId,
        details,
        ip: '192.168.42.' + Math.floor(10 + Math.random() * 200)
      });

      // Auto-complete missions based on audit log
      const missions = await db.missions.where('estat').anyOf('activa', 'bloquejada').toArray();
      for (const mission of missions) {
        if (mission.estat === 'completada') continue;
        
        // Check if any rule matches this mission + audit log
        const matchingRules = MISSION_AUTOCOMPLETE.filter(rule =>
          rule.missionId === mission.id &&
          rule.resource === resource &&
          rule.action === action &&
          (!rule.codiMatch || resourceId.includes(rule.codiMatch)) &&
          (!rule.detailContains || details.toLowerCase().includes(rule.detailContains.toLowerCase()))
        );

        if (matchingRules.length > 0 && mission.estat === 'activa') {
          // Comprova requisits de rol
          const rolesRequerits = MISSION_ROLES[mission.id];
          if (rolesRequerits && rolesRequerits.length > 0) {
            const rolActual = get().userRole;
            if (!rolesRequerits.includes(rolActual)) {
              continue; // No compleix requisit de rol → no completa la missió
            }
          }
          await db.missions.update(mission.id, { estat: 'completada' });
          await get().addScore(mission.puntuacio);

          // Desbloqueja missions següents
          const unlocks = MISSION_UNLOCKS[mission.id] || [];
          for (const unlockId of unlocks) {
            await db.missions.where('id').equals(unlockId).modify({ estat: 'activa' });
          }
        }
      }
    } catch (e) {
      console.error('Failed to log audit action:', e);
    }
  }

}));
