import * as React from 'react';
import {
  MenuToggle,
  Select,
  SelectList,
  SelectOption,
  TextInputGroup,
  TextInputGroupMain,
  ToolbarFilter
} from '@patternfly/react-core';
import { css } from '@patternfly/react-styles';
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
  const [filterText, setFilterText] = React.useState('');

  const getOptionKeyFromOptionValue = (optionValue: string) =>
    category.selectOptions.find(optionProps => optionProps.value === optionValue)?.key;

  const getChipFromOptionValue = (optionValue: string | undefined) =>
    optionValue ? optionValue.toString() : '';

  const getOptionKeyFromChip = (chip: string) =>
    category.selectOptions.find(optionProps => optionProps.value.toString() === chip)?.key;

  const getOptionValueFromOptionKey = (optionKey: string) =>
    category.selectOptions.find(optionProps => optionProps.key === optionKey)?.value;

  const onFilterSelect = (value: string) => {
    const optionKey = getOptionKeyFromOptionValue(value);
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

  const filteredOptions = filterText
    ? category.selectOptions.filter(optionProps => {
        const optionValue = optionProps?.value?.toString();
        return (
          optionProps?.key?.toLowerCase().includes(filterText.toLowerCase()) ||
          optionValue.toLowerCase().includes(filterText.toLowerCase())
        );
      })
    : category.selectOptions;

  const renderSelectOptions = (options: OptionPropsWithKey[]) =>
    options.map(optionProps => (
      <SelectOption
        {...optionProps}
        key={optionProps.key}
        value={optionProps.value}
        hasCheckbox
        isSelected={filterValue?.includes(optionProps.key)}
      />
    ));

  // TODO support i18n / custom text here?
  const placeholderText = category.placeholderText || `Filter by ${category.title}...`;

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
        role="menu"
        isScrollable={isScrollable}
        isOpen={isFilterDropdownOpen}
        onSelect={(_event, value) => onFilterSelect(value as string)}
        onOpenChange={(open) => {
          setIsFilterDropdownOpen(open);
          if (!open) {
            setFilterText('');
          }
        }}
        selected={selections || []}
        toggle={(toggleRef) => (
          <MenuToggle
            ref={toggleRef}
            id={`${id}-${category.key}-filter-value-select`}
            onClick={() => setIsFilterDropdownOpen(!isFilterDropdownOpen)}
            isExpanded={isFilterDropdownOpen}
            isDisabled={isDisabled || category.selectOptions.length === 0}
            aria-label={category.title}
          >
            {placeholderText}
          </MenuToggle>
        )}
      >
        <TextInputGroup>
          <TextInputGroupMain
            value={filterText}
            onChange={(_event, value) => setFilterText(value)}
            placeholder={placeholderText}
            aria-label={`${category.title} filter`}
          />
        </TextInputGroup>
        <SelectList>
          {renderSelectOptions(filteredOptions)}
        </SelectList>
      </Select>
    </ToolbarFilter>
  );
};
