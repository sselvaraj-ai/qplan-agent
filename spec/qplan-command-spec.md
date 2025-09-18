# /qplan Command Specification

## Overview
The `/qplan` command is a custom slash command that analyzes capacity planning sheets to provide comprehensive quarterly insights including capacity availability, project allocation, and team performance metrics.

## Command Syntax
```
/qplan @<quarter> [options]
```

### Parameters
- `@<quarter>`: Target quarter (e.g., `@Q1`, `@Q2`, `@Q3`, `@Q4`)
- `--sheet <path>`: Path to capacity planning sheet (Excel/CSV)
- `--output <path>`: Output file path (default: `qplan-research.md`)

### Examples
```bash
/qplan @Q2 --sheet ./capacity-q2-2024.xlsx
/qplan @Q3 --sheet ./planning/q3-capacity.csv --output ./reports/q3-insights.md
```

## Input Data Format

### Required Columns in Capacity Planning Sheet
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
| Holidays | Holiday days in period | 2 |
| PTO | Personal time off days | 3 |

### Optional Columns
| Column | Description | Example |
|--------|-------------|---------|
| Priority | Project priority | "High", "Medium", "Low" |
| Dependencies | Project dependencies | "API Gateway", "Database Migration" |
| RiskLevel | Risk assessment | "Low", "Medium", "High" |
| Skills | Required skills | "React", "Node.js", "Python" |

## Output Format

The command generates a markdown file with the following sections:

### 1. Executive Summary
- Quarter overview
- Total capacity vs allocation
- Key metrics dashboard

### 2. Capacity Analysis
```markdown
## Capacity Analysis

### Available Capacity
- **Total Dev Days**: 450 days
- **Holiday Impact**: 45 days (10%)
- **PTO Impact**: 67 days (15%)
- **Net Available**: 338 days (75%)

### Capacity Utilization
- **Allocated**: 312 days (92% of available)
- **Buffer**: 26 days (8%)
- **Over/Under Allocation**: +26 days buffer
```

### 3. Project Allocation
```markdown
## Project Allocation

### By Project Size
| Size Range | Projects | Total Days | % of Capacity |
|------------|----------|------------|---------------|
| Small (1-8) | 12 | 84 | 25% |
| Medium (9-21) | 8 | 168 | 50% |
| Large (22+) | 3 | 84 | 25% |

### By Type
- **KTLO**: 96 days (31%)
- **Technical Debt**: 36 days (11%)
```

### 4. Sprint Planning
```markdown
## Sprint Planning

### Sprint Breakdown
| Sprint | Engineers | Projects | Dev Days | Velocity |
|--------|-----------|----------|-----------|----------|
| Sprint-24-Q2-1 | 6 | 4 | 78 | 156 SP |
| Sprint-24-Q2-2 | 6 | 5 | 84 | 168 SP |
| Sprint-24-Q2-3 | 5 | 3 | 65 | 130 SP |
```

### 5. Engineer Analysis
```markdown
## Engineer Analysis

### Heroes (Top Contributors)
1. **John Doe**: 45 days allocated, 3 projects, 89 story points
2. **Jane Smith**: 42 days allocated, 4 projects, 84 story points
3. **Mike Johnson**: 38 days allocated, 2 projects, 76 story points

### Workload Distribution
| Engineer | Dev Days | Projects | Utilization | Risk Level |
|----------|----------|----------|-------------|------------|
| John Doe | 45 | 3 | 95% | Medium |
| Jane Smith | 42 | 4 | 88% | Low |
| Mike Johnson | 38 | 2 | 80% | Low |
```

### 6. Key Insights
```markdown
## Key Insights

### Capacity Insights
- Q2 shows healthy 8% capacity buffer
- Holiday impact well-planned with 10% reduction
- PTO distribution evenly spread across quarter

### Project Insights
- KTLO work appropriately allocated at 31%
- Technical debt backlog being addressed (11%)

### Team Insights
- No engineer over 95% utilization
- Balanced project distribution across skill sets
- Sprint velocity consistent at ~150 SP average
```

### 7. Recommendations
```markdown
## Recommendations

### Capacity Optimization
- [ ] Consider reallocating 10 days from features to technical debt
- [ ] Monitor John Doe's workload (95% utilization risk)
- [ ] Plan for Q3 capacity with current team velocity

### Project Planning
- [ ] Break down "Large Project Alpha" into smaller deliverables
- [ ] Add buffer days to projects with external dependencies
- [ ] Review KTLO allocation for Q3 planning
```

### 8. Risk Assessment
```markdown
## Risk Assessment

### High Risk Items
- **External API Dependency**: 15 days at risk due to vendor delays
- **Skills Gap**: React expertise needed for 3 projects

### Medium Risk Items
- **John Doe Overallocation**: 95% utilization may impact quality
- **Sprint 3 Velocity**: Reduced team size may affect delivery

### Mitigation Strategies
- Cross-train 2 engineers on React to reduce skills risk
- Add 5-day buffer to external dependency projects
- Consider contractor support for Sprint 3
```

## Implementation Details

### Data Processing Flow
1. **Parse Input**: Read Excel/CSV capacity planning sheet
2. **Validate Data**: Check required columns and data integrity
3. **Calculate Metrics**: Compute capacity, utilization, and allocation
4. **Generate Insights**: Apply business logic for recommendations
5. **Format Output**: Create structured markdown report

### Business Logic

#### Capacity Calculation
```javascript
netCapacity = totalDevDays - holidays - pto
utilization = allocatedDays / netCapacity
buffer = netCapacity - allocatedDays
```

#### Hero Identification
- Rank engineers by total allocated days
- Consider project complexity and story points
- Factor in cross-project collaboration

#### Risk Assessment
- Utilization > 90% = High Risk
- Utilization 80-90% = Medium Risk
- Utilization < 80% = Low Risk

#### Project Categorization
- **FTO (Feature)**: New functionality, enhancements
- **KTLO (Keep The Lights On)**: Maintenance, support, operations
- **Technical Debt**: Refactoring, architecture improvements

### Error Handling
- Missing required columns: Show clear error message
- Invalid date formats: Attempt parsing with fallback
- Malformed data: Skip rows with warnings
- Empty sheet: Generate template with instructions

### Performance Considerations
- Support sheets up to 1000 rows
- Cache parsed data for multiple quarter analysis
- Stream processing for large files
- Memory-efficient data structures

## Testing Requirements

### Unit Tests
- Data parsing accuracy
- Calculation correctness
- Edge case handling

### Integration Tests
- End-to-end command execution
- Multiple sheet format support
- Output file generation

### Sample Data
- Provide sample capacity planning sheet
- Include various scenarios (over/under allocation)
- Test with different team sizes and project types