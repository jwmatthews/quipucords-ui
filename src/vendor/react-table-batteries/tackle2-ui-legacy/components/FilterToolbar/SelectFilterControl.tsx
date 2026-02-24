import * as React from 'react';
import { MenuToggle, MenuToggleElement, Select, SelectList, SelectOption, ToolbarFilter } from '@patternfly/react-core';
import { FilterControlProps } from './FilterControl';
import { SelectFilterCategory } from './FilterToolbar';

export interface SelectFilterControlProps<TItem, TFilterCategoryKey extends string>
  extends FilterControlProps<TItem, TFilterCategoryKey> {
  category: SelectFilterCategory<TItem, TFilterCategoryKey>;
  isScrollable?: boolean;
}

export const SelectFilterControl = <TItem, TFilterCategoryKey extends string>({
  category,
  filterValue,
  setFilterValue,
  showToolbarItem,
  isDisabled = false,
  id
}: React.PropsWithChildren<SelectFilterControlProps<TItem, TFilterCategoryKey>>): JSX.Element | null => {
  const [isOpen, setIsOpen] = React.useState(false);

  const getOptionKeyFromOptionValue = (optionValue: string) =>
    category.selectOptions.find(optionProps => optionProps.value === optionValue)?.key;

  const getChipFromOptionValue = (optionValue: string | undefined) => (optionValue ? optionValue.toString() : '');

  const getOptionKeyFromChip = (chip: string) =>
    category.selectOptions.find(optionProps => optionProps.value.toString() === chip)?.key;

  const getOptionValueFromOptionKey = (optionKey: string) =>
    category.selectOptions.find(optionProps => optionProps.key === optionKey)?.value;

  const onFilterSelect = (_event: React.MouseEvent | undefined, value: string | number | undefined) => {
    const optionValue = String(value);
    const optionKey = getOptionKeyFromOptionValue(optionValue);
    setFilterValue(optionKey ? [optionKey] : null);
    setIsOpen(false);
  };

  const onFilterClear = (chip: string) => {
    const optionKey = getOptionKeyFromChip(chip);
    const newValue = filterValue ? filterValue.filter(val => val !== optionKey) : [];
    setFilterValue(newValue.length > 0 ? newValue : null);
  };

  const selections = filterValue ? filterValue.map(getOptionValueFromOptionKey) : null;
  const chips = selections ? selections.map(getChipFromOptionValue) : [];

  const selectedValue = selections && selections.length > 0 ? selections[0] : undefined;

  const toggle = (tRef: React.Ref<MenuToggleElement>) => (
    <MenuToggle
      ref={tRef}
      aria-label={category.title}
      id={`${id}-${category.key}-filter-value-select`}
      onClick={() => setIsOpen(!isOpen)}
      isExpanded={isOpen}
      isDisabled={isDisabled || category.selectOptions.length === 0}
      isFullWidth
    >
      {selectedValue || 'Any'}
    </MenuToggle>
  );

  return (
    <ToolbarFilter
      id={`${id}-filter-control-${category.key}`}
      labels={chips}
      deleteLabel={(_, chip) => onFilterClear(chip as string)}
      categoryName={category.title}
      showToolbarItem={showToolbarItem}
    >
      <Select
        aria-label={category.title}
        toggle={toggle}
        onSelect={onFilterSelect}
        selected={selectedValue}
        isOpen={isOpen}
        onOpenChange={setIsOpen}
      >
        <SelectList>
          {category.selectOptions.map(optionProps => (
            <SelectOption
              key={optionProps.key}
              value={optionProps.value}
              isDisabled={optionProps.isDisabled}
            >
              {optionProps.value}
            </SelectOption>
          ))}
        </SelectList>
      </Select>
    </ToolbarFilter>
  );
};
