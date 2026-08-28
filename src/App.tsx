import React, { useState } from 'react';
import { BeneficiaryRecord, ScreenId } from './types';
import { INITIAL_BENEFICIARIES } from './data/mockBeneficiaries';
import { Layout } from './components/Layout';
import { PortalLoginScreen } from './screens/PortalLoginScreen';
import { DashboardScreen } from './screens/DashboardScreen';
import { BatchUploadsScreen } from './screens/BatchUploadsScreen';
import { VerificationQueueScreen } from './screens/VerificationQueueScreen';
import { ReportsDashboardScreen } from './screens/ReportsDashboardScreen';
import { FlaggedRecordReviewScreen } from './screens/FlaggedRecordReviewScreen';
import { EnumeratorDashboardScreen } from './screens/EnumeratorDashboardScreen';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<ScreenId>('portal_login');
  const [beneficiaries, setBeneficiaries] = useState<BeneficiaryRecord[]>(INITIAL_BENEFICIARIES);
  const [selectedBeneficiary, setSelectedBeneficiary] = useState<BeneficiaryRecord>(INITIAL_BENEFICIARIES[0]);
  const [userRole, setUserRole] = useState<'admin' | 'enumerator'>('admin');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (message: string) => {
    setToastMessage(message);
    setTimeout(() => {
      setToastMessage((prev) => (prev === message ? null : prev));
    }, 4000);
  };

  const handleNavigate = (screen: ScreenId) => {
    setCurrentScreen(screen);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartVerification = () => {
    setCurrentScreen('verification_queue');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddBeneficiary = (newRecord: BeneficiaryRecord) => {
    setBeneficiaries((prev) => [newRecord, ...prev]);
    showToast(`Beneficiary "${newRecord.name}" added to batch`);
  };

  const handleAddBeneficiariesBatch = (newRecords: BeneficiaryRecord[], fileName?: string) => {
    setBeneficiaries((prev) => [...newRecords, ...prev]);
    showToast(`Successfully imported ${newRecords.length} records${fileName ? ` from ${fileName}` : ''}`);
  };

  const handleUpdateBeneficiaries = (updatedList: BeneficiaryRecord[]) => {
    setBeneficiaries(updatedList);
  };

  // Functional single-record patch, safe to call from concurrent async AI verification
  // calls that resolve at unpredictable times relative to each other.
  const handleUpdateBeneficiary = (id: string, patch: Partial<BeneficiaryRecord>) => {
    setBeneficiaries((prev) => prev.map((b) => (b.id === id ? {...b, ...patch} : b)));
  };

  const handleSelectBeneficiaryForReview = (beneficiary: BeneficiaryRecord) => {
    setSelectedBeneficiary(beneficiary);
    setCurrentScreen('flagged_review');
  };

  const handleResolveCase = (id: string, action: 'resolved' | 'escalated') => {
    setBeneficiaries((prev) =>
      prev.map((b) => {
        if (b.id === id) {
          return {
            ...b,
            currentStatus: action === 'resolved' ? 'verified' : 'flagged',
          };
        }
        return b;
      })
    );

    if (action === 'resolved') {
      showToast(`Case ${id} marked as resolved`);
    } else {
      showToast(`Case ${id} escalated for field re-visit`);
    }
  };

  // If on Portal Login Screen, render standalone login view
  if (currentScreen === 'portal_login') {
    return (
      <PortalLoginScreen
        onNavigate={handleNavigate}
        setUserRole={setUserRole}
      />
    );
  }

  // Otherwise render within shared Layout
  return (
    <Layout
      currentScreen={currentScreen}
      onNavigate={handleNavigate}
      userRole={userRole}
      toastMessage={toastMessage}
      onCloseToast={() => setToastMessage(null)}
    >
      {currentScreen === 'dashboard' && (
        <DashboardScreen
          beneficiaries={beneficiaries}
          onNavigate={handleNavigate}
          onSelectBeneficiaryForReview={handleSelectBeneficiaryForReview}
          onShowToast={showToast}
          onAddBeneficiariesBatch={handleAddBeneficiariesBatch}
          onAddBeneficiary={handleAddBeneficiary}
        />
      )}

      {currentScreen === 'batch_uploads' && (
        <BatchUploadsScreen
          beneficiaries={beneficiaries}
          onStartVerification={handleStartVerification}
          onAddBeneficiary={handleAddBeneficiary}
          onAddBeneficiariesBatch={handleAddBeneficiariesBatch}
          onNavigate={handleNavigate}
        />
      )}

      {currentScreen === 'verification_queue' && (
        <VerificationQueueScreen
          beneficiaries={beneficiaries}
          onUpdateBeneficiaries={handleUpdateBeneficiaries}
          onUpdateBeneficiary={handleUpdateBeneficiary}
          onNavigate={handleNavigate}
          onSelectBeneficiaryForReview={handleSelectBeneficiaryForReview}
        />
      )}

      {currentScreen === 'reports' && (
        <ReportsDashboardScreen
          beneficiaries={beneficiaries}
          onSelectBeneficiaryForReview={handleSelectBeneficiaryForReview}
          onNavigate={handleNavigate}
          onShowToast={showToast}
        />
      )}

      {currentScreen === 'flagged_review' && (
        <FlaggedRecordReviewScreen
          beneficiary={selectedBeneficiary}
          onNavigate={handleNavigate}
          onResolveCase={handleResolveCase}
        />
      )}

      {currentScreen === 'enumerator_dashboard' && (
        <EnumeratorDashboardScreen
          beneficiaries={beneficiaries}
          onNavigate={handleNavigate}
          onSelectBeneficiaryForReview={handleSelectBeneficiaryForReview}
          onShowToast={showToast}
        />
      )}
    </Layout>
  );
}
