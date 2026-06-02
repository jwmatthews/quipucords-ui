import * as React from 'react';
import {
  ToolbarFilter,
  Select,
  SelectList,
  SelectOption,
  MenuToggle,
  MenuToggleElement,
  Badge,
  TextInputGroup,
  TextInputGroupMain,
  TextInputGroupUtilities,
  Button,
  ButtonVariant,
} from '@patternfly/react-core';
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
  const toggleRef = React.useRef<MenuToggleElement>(null);
  const textInputRef = React.useRef<HTMLInputElement>(null);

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
        // Note: The in-dropdown filter can match the option's key or value. This may not be desirable?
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
        isSelected={selections?.includes(optionProps.value)}
      >
        {optionProps.children || optionProps.value}
      </SelectOption>
    ));

  // TODO support i18n / custom text here?
  const placeholderText = category.placeholderText || `Filter by ${category.title}...`;

  const selectedCount = filterValue?.length || 0;

  const toggle = (toggleRefProp: React.RefObject<MenuToggleElement>) => (
    <MenuToggle
      ref={toggleRefProp}
      id={`${id}-${category.key}-filter-value-select`}
      onClick={() => setIsFilterDropdownOpen(!isFilterDropdownOpen)}
      isExpanded={isFilterDropdownOpen}
      isDisabled={isDisabled || category.selectOptions.length === 0}
      className={css(isScrollable && 'isScrollable')}
      badge={selectedCount > 0 ? <Badge isRead>{selectedCount}</Badge> : undefined}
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
        aria-label={category.title}
        role="menu"
        isOpen={isFilterDropdownOpen}
        selected={selections || []}
        onSelect={(_event, value) => onFilterSelect(value as string)}
        onOpenChange={(open) => {
          setIsFilterDropdownOpen(open);
          if (!open) {
            setFilterText('');
          }
        }}
        toggle={toggle}
        isScrollable={isScrollable}
      >
        <TextInputGroup>
          <TextInputGroupMain
            value={filterText}
            onChange={(_event, value) => setFilterText(value)}
            innerRef={textInputRef}
            placeholder={placeholderText}
            aria-label={`Filter options for ${category.title}`}
          />
          {filterText && (
            <TextInputGroupUtilities>
              <Button
                variant={ButtonVariant.plain}
                onClick={() => setFilterText('')}
                aria-label="Clear filter text"
              >
                <TimesIcon />
              </Button>
            </TextInputGroupUtilities>
          )}
        </TextInputGroup>
        <SelectList>
          {renderSelectOptions(filteredOptions)}
        </SelectList>
      </Select>
    </ToolbarFilter>
  );
};
