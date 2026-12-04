# shadcn/ui parity report

Generated: 2026-12-04T17:19:15.134Z

Coverage: 30/65 shadcn components (46%)

## Implemented (30)

- accordion
- alert
- avatar
- badge
- breadcrumb
- bubble
- button
- calendar
- carousel
- checkbox
- combobox
- command
- context-menu
- dialog
- drawer
- dropdown-menu
- input
- input-otp
- menubar
- navigation-menu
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

## Missing (17)

- collapsible
- marker
- message
- message-scroller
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

## Won't build (18)

- alert-dialog — use modal
- aspect-ratio — No need as this is just a css property declaring aspect-ratio
- attachment — Implementation component
- button-group — No unique behavior beyond Button + layout/separator styling; revisit only if a real use case needs the separator/text-slot composition.
- card — It's just a styled div
- chart — We're using react-chartjs-2 because we regularly deal with huge datasets, which recharts is not as good with
- code-block — We will build this if we have a valid need for it that can't be solved by using <code>
- direction — We implemented this and added it to ThemeProvider
- empty — Deferring until a real-world usecase for this is identified
- field — Already handled with InputWrapper, now exposed directly - see Input/AGENTS.md
- form — We don't need it because we already handle this functionality
- hover-card — It's just a tooltip
- input-group — Already handled with input wrapper
- item — HTML div handles this functionality
- kbd — Deferring until a real-world usecase for this is identified
- label — Use html
- native-select — Craftsmans select is already native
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
