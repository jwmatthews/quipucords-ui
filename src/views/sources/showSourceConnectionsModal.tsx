/**
 * A modal component displaying connection statuses (successful, failed, unreachable) for a source.
 * Utilizes expandable lists and status icons for clarity.
 *
 * @module connectionsModal
 */
import React, { useCallback, useState } from 'react';
import { Modal, ModalVariant, ModalHeader, ModalBody, ModalFooter, Button, List, ListItem } from '@patternfly/react-core';
import { ExclamationCircleIcon, ExclamationTriangleIcon, CheckCircleIcon } from '@patternfly/react-icons';
import { Tbody, Tr, Td, Table, ExpandableRowContent } from '@patternfly/react-table';
import { type SourceType, type Connections } from '../../types/types';
import './showSourceConnectionsModal.css';

interface ShowConnectionsModalProps {
  isOpen: boolean;
  source?: Pick<SourceType, 'name'>;
  onClose?: () => void;
  connections: Connections;
}

const ShowConnectionsModal: React.FC<ShowConnectionsModalProps> = ({
  isOpen,
  source,
  onClose = Function.prototype,
  connections
}) => {
  const [expanded, setExpanded] = useState<string[]>([]);
  const onToggle = useCallback(
    section => {
      const index = expanded.indexOf(section);
      const newExpanded =
        index >= 0
          ? [...expanded.slice(0, index), ...expanded.slice(index + 1, expanded.length)]
          : [...expanded, section];
      setExpanded(newExpanded);
    },
    [expanded]
  );

  return (
    <Modal
      variant={ModalVariant.small}
      isOpen={isOpen}
      onClose={() => {
        setExpanded([]);
        return onClose();
      }}
    >
      <ModalHeader title={source?.name} />
      <ModalBody>
        <Table aria-label={'Connections lists'}>
          {[
            {
              category: 'failed',
              icon: (
                <ExclamationCircleIcon color="var(--pf-t--global--icon--color--status--danger--default)" />
              ),
              label: 'Failed connections'
            },
            {
              category: 'unreachable',
              icon: (
                <ExclamationTriangleIcon color="var(--pf-t--global--icon--color--status--warning--default)" />
              ),
              label: 'Unreachable systems'
            },
            {
              category: 'successful',
              icon: (
                <CheckCircleIcon color="var(--pf-t--global--icon--color--status--success--default)" />
              ),
              label: 'Successful connections'
            }
          ].map((obj, rowIndex) => {
            return (
              <Tbody key={obj.category} isExpanded={expanded.includes(obj.category)}>
                <Tr>
                  <Td
                    width={10}
                    expand={{
                      rowIndex,
                      isExpanded: expanded.includes(obj.category),
                      onToggle: () => onToggle(obj.category),
                      expandId: `${obj.category}-expandable`
                    }}
                  />
                  <Td width={10}>{obj.icon}</Td>
                  <Td width={80}>{obj.label}</Td>
                </Tr>
                <Tr isExpanded={expanded.includes(obj.category)}>
                  <Td />
                  <Td />
                  <Td>
                    <ExpandableRowContent>
                      <List isPlain>
                        {(connections[obj.category]?.length &&
                          connections[obj.category].map(connection => (
                            <ListItem key={connection.name}>{connection.name}</ListItem>
                          ))) || <ListItem>N/A</ListItem>}
                      </List>
                    </ExpandableRowContent>
                  </Td>
                </Tr>
              </Tbody>
            );
          })}
        </Table>
      </ModalBody>
      <ModalFooter>
        <Button
          key="cancel"
          variant="secondary"
          onClick={() => {
            setExpanded([]);
            return onClose();
          }}
        >
          Close
        </Button>
      </ModalFooter>
    </Modal>
  );
};

export { ShowConnectionsModal as default, ShowConnectionsModal, type ShowConnectionsModalProps };
