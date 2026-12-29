import test from 'node:test'
import assert from 'node:assert/strict'
import { reports, reportPath } from '../app/projects/reports.ts'

test('reports have unique paths and titles, official references, and trackable cities', () => {
  assert.equal(new Set(reports.map(reportPath)).size, reports.length)
  assert.equal(new Set(reports.map(r => r.title)).size, reports.length)
  for (const report of reports) {
    assert.match(reportPath(report), /^\/projects\/[a-z0-9-]+$/)
    assert.match('report_' + report.city.toLowerCase(), /^[a-z0-9_-]{1,35}$/)
    assert.equal(new Date(report.reviewed).toISOString().slice(0,10), report.reviewed)
    assert.ok(report.sources.length > 0)
    for (const source of report.sources) assert.equal(new URL(source.url).protocol, 'https:')
    assert.ok(report.trades.length >= 2)
    for (const trade of report.trades) assert.ok(trade.question.endsWith('?'))
  }
})
