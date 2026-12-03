# shadcn/ui parity report

Generated: 2026-12-03T17:08:33.003Z

Coverage: 18/65 shadcn components (28%)

## Implemented (18)

- accordion
- alert
- avatar
- button
- carousel
- checkbox
- dialog
- input
- pagination
- popover
- progress
- select
- sheet
- skeleton
- spinner
- switch
- textarea
- tooltip

## Missing (35)

- alert-dialog
- attachment
- badge
- breadcrumb
- bubble
- calendar
- card
- collapsible
- combobox
- command
- context-menu
- drawer
- dropdown-menu
- field
- hover-card
- input-otp
- marker
- menubar
- message
- message-scroller
- native-select
- navigation-menu
- questionnaire
- radio-group
- resizable
- scroll-area
- separator
- sidebar
- slider
- sonner
- tabs
- toast
- toggle
- toggle-group
- trace

## Won't build (12)

- aspect-ratio — No need as this is just a css property declaring aspect-ratio
- button-group — No unique behavior beyond Button + layout/separator styling; revisit only if a real use case needs the separator/text-slot composition.
- chart — We're using react-chartjs-2 because we regularly deal with huge datasets, which recharts is not as good with
- code-block — We will build this if we have a valid need for it that can't be solved by using <code>
- direction — We implemented this and added it to ThemeProvider
- empty — Deferring until a real-world usecase for this is identified
- form — We don't need it because we already handle this functionality
- input-group — Already handled with input wrapper
- item — HTML div handles this functionality
- kbd — Deferring until a real-world usecase for this is identified
- label — Use html
- table — For simple tables, just use <table> html. For advanced tables and large datasets, refer to organisms/tables for ag-grid-community examples

## craftsman-only components not in shadcn's registry (11)

- DatePicker
- DateRangePicker
- DateTimePicker
- InputNumber
- InputPassword
- InputPhone
- RadioButton
- SelectWheel
- SortableList
- Text
- TimePicker
