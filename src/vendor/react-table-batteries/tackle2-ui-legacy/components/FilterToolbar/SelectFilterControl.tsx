import * as React from 'react';
import { MenuToggle, Select, SelectOption, ToolbarFilter } from '@patternfly/react-core';
import { css } from '@patternfly/react-styles';
import { FilterControlProps } from './FilterControl';
import { SelectFilterCategory, OptionPropsWithKey } from './FilterToolbar';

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
  isScrollable = false,
  id
}: React.PropsWithChildren<SelectFilterControlProps<TItem, TFilterCategoryKey>>): JSX.Element | null => {
  const [isFilterDropdownOpen, setIsFilterDropdownOpen] = React.useState(false);

  const getOptionKeyFromOptionValue = (optionValue: string) =>
    category.selectOptions.find(optionProps => optionProps.value === optionValue)?.key;

  const getChipFromOptionValue = (optionValue: string | undefined) =>
    optionValue ? optionValue.toString() : '';

  const getOptionKeyFromChip = (chip: string) =>
    category.selectOptions.find(optionProps => optionProps.value.toString() === chip)?.key;

  const getOptionValueFromOptionKey = (optionKey: string) =>
    category.selectOptions.find(optionProps => optionProps.key === optionKey)?.value;

  const onFilterSelect = (_event: React.MouseEvent<Element, MouseEvent> | undefined, value?: string | number) => {
    const optionKey = getOptionKeyFromOptionValue(String(value));
    setFilterValue(optionKey ? [optionKey] : null);
    setIsFilterDropdownOpen(false);
  };

  const onFilterClear = (chip: string) => {
    const optionKey = getOptionKeyFromChip(chip);
    const newValue = filterValue ? filterValue.filter(val => val !== optionKey) : [];
    setFilterValue(newValue.length > 0 ? newValue : null);
  };

  // Select expects "selections" to be an array of the "value" props from the relevant optionProps
  const selections = filterValue ? filterValue.map(getOptionValueFromOptionKey) : null;

  const chips = selections ? selections.map(getChipFromOptionValue) : [];

  const currentSelection = selections && selections.length > 0 ? selections[0] : undefined;

  return (
    <ToolbarFilter
      id={`${id}-filter-control-${category.key}`}
      labels={chips}
      deleteLabel={(_, chip) => onFilterClear(chip as string)}
      categoryName={category.title}
      showToolbarItem={showToolbarItem}
    >
      <Select
        className={css(isScrollable && 'isScrollable')}
        aria-label={category.title}
        onSelect={onFilterSelect}
        selected={currentSelection}
        isOpen={isFilterDropdownOpen}
        onOpenChange={isOpen => setIsFilterDropdownOpen(isOpen)}
        toggle={toggleRef => (
          <MenuToggle
            ref={toggleRef}
            id={`${id}-${category.key}-filter-value-select`}
            onClick={() => setIsFilterDropdownOpen(!isFilterDropdownOpen)}
            isExpanded={isFilterDropdownOpen}
            isDisabled={isDisabled || category.selectOptions.length === 0}
            style={{ width: '100%' } as React.CSSProperties}
          >
            {currentSelection || 'Any'}
          </MenuToggle>
        )}
      >
        {category.selectOptions.map(optionProps => (
          <SelectOption
            key={optionProps.key}
            value={optionProps.value}
            isSelected={currentSelection === optionProps.value}
          >
            {optionProps.value}
          </SelectOption>
        ))}
      </Select>
    </ToolbarFilter>
  );
};
