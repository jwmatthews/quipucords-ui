import * as React from 'react';
import { ToolbarFilter, Select, SelectOption, SelectList, MenuToggle, MenuToggleElement } from '@patternfly/react-core';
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
  id
}: React.PropsWithChildren<SelectFilterControlProps<TItem, TFilterCategoryKey>>): JSX.Element | null => {
  const [isFilterDropdownOpen, setIsFilterDropdownOpen] = React.useState(false);

  const getChipFromOptionValue = (optionValue: string | undefined) =>
    optionValue ? optionValue.toString() : '';

  const getOptionValueFromOptionKey = (optionKey: string) =>
    category.selectOptions.find(optionProps => optionProps.key === optionKey)?.value;

  const onFilterSelect = (_event: React.MouseEvent | undefined, value: string | number | undefined) => {
    const optionKey = value as string;
    setFilterValue(optionKey ? [optionKey] : null);
    setIsFilterDropdownOpen(false);
  };

  const onFilterClear = (chip: string) => {
    const optionKey = category.selectOptions.find(optionProps => optionProps.value.toString() === chip)?.key;
    const newValue = filterValue ? filterValue.filter(val => val !== optionKey) : [];
    setFilterValue(newValue.length > 0 ? newValue : null);
  };

  const selections = filterValue ? filterValue.map(getOptionValueFromOptionKey) : null;
  const chips = selections ? selections.map(getChipFromOptionValue) : [];

  const selectedLabel = filterValue && filterValue.length > 0
    ? getOptionValueFromOptionKey(filterValue[0]) || 'Any'
    : 'Any';

  const toggle = (toggleRef: React.Ref<MenuToggleElement>) => (
    <MenuToggle
      ref={toggleRef}
      onClick={() => setIsFilterDropdownOpen(!isFilterDropdownOpen)}
      isExpanded={isFilterDropdownOpen}
      isDisabled={isDisabled || category.selectOptions.length === 0}
      style={{ width: '200px' } as React.CSSProperties}
    >
      {selectedLabel}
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
        selected={filterValue?.[0] || ''}
        isOpen={isFilterDropdownOpen}
        onOpenChange={setIsFilterDropdownOpen}
      >
        <SelectList>
          {category.selectOptions.map((optionProps: OptionPropsWithKey) => (
            <SelectOption
              key={optionProps.key}
              value={optionProps.key}
            >
              {optionProps.value}
            </SelectOption>
          ))}
        </SelectList>
      </Select>
    </ToolbarFilter>
  );
};
