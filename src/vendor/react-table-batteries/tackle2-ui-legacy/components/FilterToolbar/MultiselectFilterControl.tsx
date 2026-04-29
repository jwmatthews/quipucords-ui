import * as React from 'react';
import {
  MenuToggle,
  Select,
  SelectList,
  SelectOption,
  ToolbarFilter
} from '@patternfly/react-core';
import { FilterControlProps } from './FilterControl';
import { MultiselectFilterCategory, OptionPropsWithKey } from './FilterToolbar';

export interface MultiselectFilterControlProps<TItem, TFilterCategoryKey extends string>
  extends FilterControlProps<TItem, TFilterCategoryKey> {
  category: MultiselectFilterCategory<TItem, TFilterCategoryKey>;
  isScrollable?: boolean;
}

export const MultiselectFilterControl = <TItem, TFilterCategoryKey extends string>({
  category,
  filterValue,
  setFilterValue,
  showToolbarItem,
  isDisabled = false,
  isScrollable = false,
  id
}: React.PropsWithChildren<MultiselectFilterControlProps<TItem, TFilterCategoryKey>>): JSX.Element | null => {
  const [isFilterDropdownOpen, setIsFilterDropdownOpen] = React.useState(false);

  const getOptionKeyFromOptionValue = (optionValue: string) =>
    category.selectOptions.find(optionProps => optionProps.value === optionValue)?.key;

  const getChipFromOptionValue = (optionValue: string | undefined) =>
    optionValue ? optionValue.toString() : '';

  const getOptionKeyFromChip = (chip: string) =>
    category.selectOptions.find(optionProps => optionProps.value.toString() === chip)?.key;

  const getOptionValueFromOptionKey = (optionKey: string) =>
    category.selectOptions.find(optionProps => optionProps.key === optionKey)?.value;

  const onFilterSelect = (_event: React.MouseEvent<Element, MouseEvent> | undefined, value: string | number | undefined) => {
    const optionKey = getOptionKeyFromOptionValue(String(value));
    if (optionKey && filterValue?.includes(optionKey)) {
      const updatedValues = filterValue.filter((item: string) => item !== optionKey);
      setFilterValue(updatedValues);
    } else if (filterValue) {
      const updatedValues = [...filterValue, optionKey];
      setFilterValue(updatedValues as string[]);
    } else {
      setFilterValue([optionKey || '']);
    }
  };

  const onFilterClear = (chip: string) => {
    const optionKey = getOptionKeyFromChip(chip);
    const newValue = filterValue ? filterValue.filter(val => val !== optionKey) : [];
    setFilterValue(newValue.length > 0 ? newValue : null);
  };

  // Select expects "selected" to be an array of the "value" props from the relevant optionProps
  const selections = filterValue ? filterValue.map(getOptionValueFromOptionKey) : null;

  const chips = selections ? selections.map(getChipFromOptionValue) : [];

  // TODO support i18n / custom text here?
  const placeholderText = category.placeholderText || `Filter by ${category.title}...`;

  const toggle = (toggleRef: React.Ref<any>) => (
    <MenuToggle
      ref={toggleRef}
      onClick={() => setIsFilterDropdownOpen(!isFilterDropdownOpen)}
      isExpanded={isFilterDropdownOpen}
      isDisabled={isDisabled || category.selectOptions.length === 0}
      id={`${id}-${category.key}-filter-value-select`}
    >
      {placeholderText}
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
        role="menu"
        aria-label={category.title}
        isOpen={isFilterDropdownOpen}
        selected={selections || []}
        onSelect={onFilterSelect}
        onOpenChange={setIsFilterDropdownOpen}
        toggle={toggle}
        isScrollable={isScrollable}
      >
        <SelectList>
          {category.selectOptions.map((optionProps: OptionPropsWithKey) => (
            <SelectOption
              key={optionProps.key}
              value={optionProps.value}
              hasCheckbox
              isSelected={selections?.includes(optionProps.value)}
            >
              {optionProps.value}
            </SelectOption>
          ))}
        </SelectList>
      </Select>
    </ToolbarFilter>
  );
};
