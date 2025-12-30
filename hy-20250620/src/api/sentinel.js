import api from './index.js'

// Sentinel Rulesets API
export const sentinelAPI = {
  // list rulesets
  async list(params = {}) {
    const res = await api.get('/api/sentinel/rulesets', { params })
    return res?.rulesets || res?.data || res || []
  },

  async get(id) {
    const res = await api.get(`/api/sentinel/rulesets/${id}`)
    return res?.ruleset || res
  },

  // create ruleset (definition_json must be string)
  async create(payload) {
    const res = await api.post('/api/sentinel/rulesets', payload)
    return res?.ruleset || res
  },

  async update(id, payload) {
    const res = await api.put(`/api/sentinel/rulesets/${id}`, payload)
    return res
  },

  async enable(id) {
    const res = await api.post(`/api/sentinel/rulesets/${id}/enable`)
    return res
  },

  async disable(id) {
    const res = await api.post(`/api/sentinel/rulesets/${id}/disable`)
    return res
  },

  async runs(rulesetId) {
    const res = await api.get('/api/sentinel/runs', { params: { ruleset_id: rulesetId } })
    return res?.runs || res?.data || res || []
  },

  async runNow(id) {
    const res = await api.post(`/api/sentinel/rulesets/${id}/run-now`)
    return res
  },

  async remove(id) {
    const res = await api.delete(`/api/sentinel/rulesets/${id}`)
    return res
  }
}

export default sentinelAPI


