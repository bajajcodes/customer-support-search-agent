# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Development Commands

- **Run development server**: `pnpm dev` (uses tsx watch to run index.ts with hot reload)
- **Install dependencies**: `pnpm install`

## Project Architecture

This is a customer support search agent that uses AI to classify, extract data from, and debug customer support queries related to call-related issues in the Vapi platform.

### Core Components

**index.ts** - Main application entry point that orchestrates the support query processing pipeline:
1. Classifies user queries using `getSupportQueryLabel()`
2. Extracts structured data using `createSupportQueryData()`
3. Debugs queries using `debugUserQuery()` with AI tools

**schema.ts** - Zod schemas defining the data structures:
- `supportQueryClassification` - Classifies queries into categories (transfer-call-debugging, function-type-tool-call-debugging, transport-type-sip-debugging, other)
- `userQueryDataExtractor` - Extracts call data (call_id, timestamps, expected/actual responses)
- `userQueryDebugger` - Validates records and generates debugging responses

**systemPrompts.ts** - Contains AI system prompts for:
- `userQueryClassification` - Guides query classification with similarity scoring
- `userQueryDataExtractor` - Extracts structured data from natural language queries
- `userQueryDebugger` - Orchestrates debugging validation and tool usage

**utils.ts** - Utility functions including `readCallLogsFile()` for CSV call log processing

**testData.ts** - Test cases with expected classification labels for validation

**debuggingPrompts.ts** - Contains debugging rules and playbooks for different issue types

### AI Tools Integration

The system uses two AI tools defined in index.ts:
- `fetchCallLogs` - Retrieves call logs by call_id from CSV files
- `getDebuggingRules` - Gets debugging rules based on issue classification tags

### Models Used

- **Main model**: `gpt-4.1` for classification and data extraction
- **Thinking model**: `gpt-5` for complex debugging with tool usage

### Data Flow

1. Raw customer support query → Classification (tag + confidence score)
2. Classified query → Data extraction (structured call data)
3. Extracted data → Debugging validation and tool-assisted resolution

### Environment Variables

Required in `.env`:
- `OPENAI_API_KEY` - OpenAI API key for GPT models
- `ANTHROPIC_API_KEY` - Anthropic API key (backup/alternative)

### Call Log Processing

Call logs are stored as CSV files with naming pattern: `call_logs_{call_id}.csv`
The system reads these files to provide debugging context for specific calls.