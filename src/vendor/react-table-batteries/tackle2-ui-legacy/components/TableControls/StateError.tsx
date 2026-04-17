import React from 'react';
import { EmptyState, EmptyStateBody, EmptyStateHeader, EmptyStateIcon, EmptyStateVariant } from '@patternfly/react-core';
import ExclamationCircleIcon from '@patternfly/react-icons/dist/esm/icons/exclamation-circle-icon';

export const StateError: React.FC = () => (
  <EmptyState variant={EmptyStateVariant.sm}>
    <EmptyStateHeader titleText="Unable to connect" headingLevel="h2" icon={<EmptyStateIcon icon={ExclamationCircleIcon} />} />
    <EmptyStateBody>There was an error retrieving data. Check your connection and try again.</EmptyStateBody>
  </EmptyState>
);
