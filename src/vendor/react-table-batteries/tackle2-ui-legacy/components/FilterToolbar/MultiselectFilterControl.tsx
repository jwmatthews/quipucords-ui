import * as React from 'react';
/* eslint-disable import/named */
import {
  MenuToggle,
  MenuToggleElement,
  Select,
  SelectList,
  SelectOption,
  TextInputGroup,
  TextInputGroupMain,
  TextInputGroupUtilities,
  Button,
  ToolbarFilter
} from '@patternfly/react-core';
/* eslint-enable import/named */
import TimesIcon from '@patternfly/react-icons/dist/esm/icons/times-icon';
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

  const getChipFromOptionValue = (optionValue: string | undefined) => (optionValue ? optionValue.toString() : '');

  const getOptionKeyFromChip = (chip: string) =>
    category.selectOptions.find(optionProps => optionProps.value.toString() === chip)?.key;

  const getOptionValueFromOptionKey = (optionKey: string) =>
    category.selectOptions.find(optionProps => optionProps.key === optionKey)?.value;

  const onFilterSelect = (_event: React.MouseEvent | undefined, value: string | number | undefined) => {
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

  const filteredOptions = category.selectOptions.filter(optionProps => {
    if (!filterText) {
      return true;
    }
    const optionValue = optionProps?.value?.toString();
    return (
      optionProps?.key?.toLowerCase().includes(filterText.toLowerCase()) ||
      optionValue.toLowerCase().includes(filterText.toLowerCase())
    );
  });

  // TODO support i18n / custom text here?
  const placeholderText = category.placeholderText || `Filter by ${category.title}...`;

  const toggle = (toggleRef: React.Ref<MenuToggleElement>) => (
    <MenuToggle
      ref={toggleRef}
      id={`${id}-${category.key}-filter-value-select`}
      onClick={() => setIsFilterDropdownOpen(!isFilterDropdownOpen)}
      isExpanded={isFilterDropdownOpen}
      isDisabled={isDisabled || category.selectOptions.length === 0}
      badge={filterValue && filterValue.length > 0 ? `${filterValue.length} selected` : undefined}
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
        className={css(isScrollable && 'isScrollable')}
        role="menu"
        aria-label={category.title}
        toggle={toggle}
        selected={selections || []}
        onSelect={onFilterSelect}
        isOpen={isFilterDropdownOpen}
        onOpenChange={setIsFilterDropdownOpen}
        isScrollable={isScrollable}
      >
        <TextInputGroup>
          <TextInputGroupMain
            value={filterText}
            onChange={(_event, value) => setFilterText(value)}
            placeholder={placeholderText}
            aria-label={`${category.title} filter`}
          />
          {filterText && (
            <TextInputGroupUtilities>
              <Button variant="plain" onClick={() => setFilterText('')} aria-label="Clear filter text">
                <TimesIcon />
              </Button>
            </TextInputGroupUtilities>
          )}
        </TextInputGroup>
        <SelectList>
          {filteredOptions.map((optionProps: OptionPropsWithKey) => (
            <SelectOption
              key={optionProps.key}
              value={optionProps.value}
              hasCheckbox
              isSelected={selections?.includes(optionProps.value)}
            >
              {optionProps.children || optionProps.value}
            </SelectOption>
          ))}
        </SelectList>
      </Select>
    </ToolbarFilter>
  );
};
