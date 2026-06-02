import * as React from 'react';
import { MenuToggle, Select, SelectList, SelectOption, ToolbarFilter } from '@patternfly/react-core';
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
    category.selectOptions.find(optionProps => optionProps.value?.toString() === chip)?.key;

  const getOptionValueFromOptionKey = (optionKey: string) =>
    category.selectOptions.find(optionProps => optionProps.key === optionKey)?.value;

  const onFilterSelect = (_event: React.MouseEvent<Element, MouseEvent> | undefined, value: string | number | undefined) => {
    const optionKey = getOptionKeyFromOptionValue(String(value));
    setFilterValue(optionKey ? [optionKey] : null);
    setIsFilterDropdownOpen(false);
  };

  const onFilterClear = (chip: string) => {
    const optionKey = getOptionKeyFromChip(chip);
    const newValue = filterValue ? filterValue.filter(val => val !== optionKey) : [];
    setFilterValue(newValue.length > 0 ? newValue : null);
  };

  // Select expects "selected" to be the "value" prop from the relevant optionProps
  const selectedValues = filterValue ? filterValue.map(getOptionValueFromOptionKey) : [];

  const chips = selectedValues.length > 0 ? selectedValues.map(getChipFromOptionValue) : [];

  const renderSelectOptions = (options: OptionPropsWithKey[]) =>
    options.map(optionProps => <SelectOption {...optionProps} key={optionProps.key} />);

  const toggle = (tRef: React.Ref<HTMLButtonElement>) => (
    <MenuToggle
      ref={tRef}
      onClick={() => setIsFilterDropdownOpen(!isFilterDropdownOpen)}
      isExpanded={isFilterDropdownOpen}
      isDisabled={isDisabled || category.selectOptions.length === 0}
      id={`${id}-${category.key}-filter-value-select`}
    >
      {selectedValues.length > 0 ? selectedValues[0] : 'Any'}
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
        className={css(isScrollable && 'isScrollable')}
        aria-label={category.title}
        onSelect={onFilterSelect}
        onOpenChange={setIsFilterDropdownOpen}
        isOpen={isFilterDropdownOpen}
        selected={selectedValues.length > 0 ? selectedValues[0] : undefined}
        toggle={(tRef) => toggle(tRef)}
      >
        <SelectList>
          {renderSelectOptions(category.selectOptions)}
        </SelectList>
      </Select>
    </ToolbarFilter>
  );
};
