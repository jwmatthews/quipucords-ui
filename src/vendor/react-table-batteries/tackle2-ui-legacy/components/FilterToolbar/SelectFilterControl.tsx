import React from 'react';
import {
  MenuToggle,
  MenuToggleElement,
  Select,
  SelectList,
  SelectOption,
  ToolbarFilter
} from '@patternfly/react-core';
import {
  FilterValue,
  SelectFilterCategory
} from './FilterToolbar';

export interface SelectFilterControlProps<TItem, TFilterCategoryKey extends string> {
  category: SelectFilterCategory<TItem, TFilterCategoryKey>;
  filterValue: FilterValue;
  setFilterValue: (newValue: FilterValue) => void;
  showToolbarItem: boolean;
  isDisabled?: boolean;
}

export const SelectFilterControl = <TItem, TFilterCategoryKey extends string>({
  category,
  filterValue,
  setFilterValue,
  showToolbarItem,
  isDisabled = false
}: React.PropsWithChildren<
  SelectFilterControlProps<TItem, TFilterCategoryKey>
>): JSX.Element | null => {
  const [isOpen, setIsOpen] = React.useState(false);

  const options = category.selectOptions || [];

  const getOptionKeyFromOptionValue = (optionValue: string) =>
    options.find(option => option.value === optionValue)?.key;

  const getOptionValueFromOptionKey = (optionKey: string) =>
    options.find(option => option.key === optionKey)?.value;

  const getOptionLabelFromOptionKey = (optionKey: string) =>
    options.find(option => option.key === optionKey)?.value || optionKey;

  const selectedKey = filterValue?.[0] || '';
  const selectedValue = selectedKey ? getOptionValueFromOptionKey(selectedKey) : undefined;

  const chips = selectedKey
    ? [{ key: selectedKey, node: getOptionLabelFromOptionKey(selectedKey) }]
    : [];

  const onSelect = (_event: React.MouseEvent | undefined, value: string | number | undefined) => {
    const optionKey = getOptionKeyFromOptionValue(String(value));
    if (optionKey) {
      setFilterValue([optionKey]);
    }
    setIsOpen(false);
  };

  const toggle = (toggleRef: React.Ref<MenuToggleElement>) => (
    <MenuToggle
      ref={toggleRef}
      onClick={() => setIsOpen(!isOpen)}
      isExpanded={isOpen}
      isDisabled={isDisabled}
      style={{ width: '100%' } as React.CSSProperties}
    >
      {selectedValue || `Any ${category.title}`}
    </MenuToggle>
  );

  return (
    <ToolbarFilter
      labels={chips.map(c => ({ key: c.key, node: c.node }))}
      deleteLabel={() => setFilterValue([])}
      categoryName={category.title}
      showToolbarItem={showToolbarItem}
    >
      <Select
        isOpen={isOpen}
        onSelect={onSelect}
        onOpenChange={setIsOpen}
        toggle={toggle}
        selected={selectedValue}
        isScrollable
      >
        <SelectList>
          {options.map(option => (
            <SelectOption key={option.key} value={option.value}>
              {option.value}
            </SelectOption>
          ))}
        </SelectList>
      </Select>
    </ToolbarFilter>
  );
};
