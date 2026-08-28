import React from 'react';
import { BeneficiaryRecord, ScreenId } from '../types';
import { DashboardScreen } from './DashboardScreen';

interface EnumeratorDashboardScreenProps {
  beneficiaries: BeneficiaryRecord[];
  onNavigate: (screen: ScreenId) => void;
  onSelectBeneficiaryForReview?: (beneficiary: BeneficiaryRecord) => void;
  onShowToast?: (message: string) => void;
  onAddBeneficiariesBatch?: (records: BeneficiaryRecord[], fileName?: string) => void;
  onAddBeneficiary?: (record: BeneficiaryRecord) => void;
}

export const EnumeratorDashboardScreen: React.FC<EnumeratorDashboardScreenProps> = ({
  beneficiaries,
  onNavigate,
  onSelectBeneficiaryForReview = () => {},
  onShowToast = () => {},
  onAddBeneficiariesBatch,
  onAddBeneficiary,
}) => {
  return (
    <DashboardScreen
      beneficiaries={beneficiaries}
      onNavigate={onNavigate}
      onSelectBeneficiaryForReview={onSelectBeneficiaryForReview}
      onShowToast={onShowToast}
      onAddBeneficiariesBatch={onAddBeneficiariesBatch}
      onAddBeneficiary={onAddBeneficiary}
    />
  );
};
