# QPlan Agent

A quarterly planning tool that generates comprehensive insights from capacity planning sheets.

## Features

- 📊 **Capacity Analysis** - Calculate available capacity, utilization, and buffer
- 🎯 **Project Allocation** - Categorize projects by size and type (FTO, KTLO, Technical Debt)
- 🏃‍♂️ **Sprint Planning** - Analyze sprint breakdown and velocity
- 👥 **Engineer Analysis** - Identify heroes and workload distribution
- 🔍 **Key Insights** - Generate actionable insights for capacity, projects, and team
- 📋 **Recommendations** - Provide optimization suggestions
- ⚠️ **Risk Assessment** - Identify and mitigate potential risks

## Installation

```bash
npm install
```

## Usage

### Command Line Interface

```bash
# Basic usage
./src/cli.js @Q2 --sheet ./sample-data/capacity-q2-2024.csv

# With custom output file
./src/cli.js @Q3 --sheet ./data/capacity.xlsx --output ./reports/q3-report.md

# Using slash command format
./src/cli.js "/qplan @Q2 --sheet ./data/capacity.csv"
```

### Supported File Formats

- Excel (.xlsx, .xls)
- CSV (.csv)

### Required Columns

Your capacity planning sheet must include these columns:

| Column | Description | Example |
|--------|-------------|---------|
| Engineer | Engineer name | "John Doe" |
| Project | Project name | "User Authentication" |
| ProjectSize | Size in story points | 21 |
| DevDays | Allocated development days | 15 |
| Sprint | Sprint identifier | "Sprint-24-Q2-1" |
| Type | Project type | "Feature", "KTLO", "Technical Debt" |
| Status | Current status | "In Progress", "Completed", "Planned" |
| StartDate | Project start date | "2024-04-01" |
| EndDate | Project end date | "2024-04-30" |

### Optional Columns

| Column | Description | Example |
|--------|-------------|---------|
| Holidays | Holiday days in period | 2 |
| PTO | Personal time off days | 3 |
| Priority | Project priority | "High", "Medium", "Low" |
| Dependencies | Project dependencies | "API Gateway" |
| RiskLevel | Risk assessment | "Low", "Medium", "High" |
| Skills | Required skills | "React", "Node.js" |

## Sample Data

A sample capacity planning sheet is included at `sample-data/capacity-q2-2024.csv`. You can test the tool with:

```bash
./src/cli.js @Q2-2024 --sheet ./sample-data/capacity-q2-2024.csv
```

## Output

The tool generates a comprehensive markdown report (`qplan-research.md` by default) with:

1. **Executive Summary** - High-level metrics and completion rates
2. **Capacity Analysis** - Available capacity, utilization, and buffer analysis
3. **Project Allocation** - Breakdown by project size and type
4. **Sprint Planning** - Sprint-by-sprint analysis with velocity metrics
5. **Engineer Analysis** - Top contributors and workload distribution
6. **Key Insights** - Actionable insights for capacity, projects, and team performance
7. **Recommendations** - Optimization suggestions for capacity, projects, and team
8. **Risk Assessment** - Risk identification and mitigation strategies

## Project Structure

```
qplan-agent/
├── src/
│   ├── cli.js          # Command line interface
│   ├── parser.js       # Excel/CSV parser
│   ├── analyzer.js     # Data analysis engine
│   ├── reporter.js     # Markdown report generator
│   └── index.js        # Main entry point
├── sample-data/
│   └── capacity-q2-2024.csv  # Sample data file
├── spec/
│   └── qplan-command-spec.md  # Detailed specification
└── package.json
```

## Error Handling

The tool provides helpful error messages for common issues:

- Missing required columns
- Invalid file formats
- Incorrect quarter format
- File not found errors
- Data validation errors

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test with sample data
5. Submit a pull request

## License

MIT License