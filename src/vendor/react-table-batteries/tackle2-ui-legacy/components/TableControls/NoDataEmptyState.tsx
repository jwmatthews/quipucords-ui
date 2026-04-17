import React from 'react';
import { EmptyState, EmptyStateBody, EmptyStateHeader, EmptyStateIcon, EmptyStateVariant } from '@patternfly/react-core';
import CubesIcon from '@patternfly/react-icons/dist/esm/icons/cubes-icon';

export interface NoDataEmptyStateProps {
  title: string;
  description?: string;
}

export const NoDataEmptyState: React.FC<NoDataEmptyStateProps> = ({ title, description }) => (
  <EmptyState variant={EmptyStateVariant.sm}>
    <EmptyStateHeader titleText={title} headingLevel="h2" icon={<EmptyStateIcon icon={CubesIcon} />} />
    {description && <EmptyStateBody>{description}</EmptyStateBody>}
  </EmptyState>
);
