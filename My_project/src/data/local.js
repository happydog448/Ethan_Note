const PREFIX = 'my_space_v1_'

export const modules = [
  { type: 'memo', style: 'memo', name: '备忘录', en: 'NOTES', icon: '✎', description: '随手记下重要的事', tint: 'blue', empty: '写下第一条备忘录吧' },
  { type: 'todo', style: 'todo', name: '待办事项', en: 'TO-DO', icon: '✓', description: '把计划一件件完成', tint: 'purple', empty: '添加一件想完成的事吧' },
  { type: 'diary', style: 'diary', name: '心情日记', en: 'JOURNAL', icon: '☼', description: '收藏每一天的心情', tint: 'pink', empty: '记录今天的心情吧' },
  { type: 'wish', style: 'wish', name: '心愿清单', en: 'WISHLIST', icon: '☆', description: '给未来留一点期待', tint: 'peach', empty: '写下第一个心愿吧' },
]

const moduleStorageKey = PREFIX + 'modules'
const homeCopyStorageKey = PREFIX + 'home_copy'
const validTints = ['blue', 'purple', 'pink', 'peach']
const validIcons = ['✎', '✓', '☼', '☆', '✦', '♡', '☕', '✿', '♫', '◈']
const validStyles = modules.map((item) => item.style)
const defaultHomeCopy = {
  greeting: { title: '你好，今天也要好好生活', description: '把生活中的点滴，轻轻放在这里。' },
  hero: { title: '给日常一点仪式感', description: '想法、计划和小心愿，都可以在这里慢慢积累。' },
}

function readHomeCopy() {
  const stored = uni.getStorageSync(homeCopyStorageKey)
  if (stored === '' || stored === undefined || stored === null) {
    return { greeting: { ...defaultHomeCopy.greeting }, hero: { ...defaultHomeCopy.hero } }
  }
  if (!stored || typeof stored !== 'object') throw new Error('首页文字数据格式异常')
  return {
    greeting: { ...defaultHomeCopy.greeting, ...(stored.greeting || {}) },
    hero: { ...defaultHomeCopy.hero, ...(stored.hero || {}) },
  }
}

export function getHomeCopy() {
  try { return readHomeCopy() }
  catch (error) {
    console.error('读取首页文字失败', error)
    return defaultHomeCopy
  }
}

export function saveHomeCopy(section, fields) {
  if (!['greeting', 'hero'].includes(section)) throw new Error('未知文字区域')
  const title = String(fields.title || '').trim().slice(0, 30)
  if (!title) throw new Error('请填写标题')
  const next = readHomeCopy()
  next[section] = { title, description: String(fields.description || '').trim().slice(0, 100) }
  uni.setStorageSync(homeCopyStorageKey, next)
  return next
}

function readModuleSettings() {
  const stored = uni.getStorageSync(moduleStorageKey)
  if (stored === '' || stored === undefined || stored === null) return { overrides: {}, custom: [], hidden: [] }
  if (!stored || typeof stored !== 'object' || !Array.isArray(stored.custom) ||
    !stored.overrides || typeof stored.overrides !== 'object' ||
    (stored.hidden !== undefined && !Array.isArray(stored.hidden))) {
    throw new Error('模块数据格式异常')
  }
  return { overrides: { ...stored.overrides }, custom: [...stored.custom], hidden: [...(stored.hidden || [])] }
}

export function getModules() {
  try {
    const settings = readModuleSettings()
    return [
      ...modules.filter((item) => !settings.hidden.includes(item.type))
        .map((item) => ({ ...item, ...(settings.overrides[item.type] || {}) })),
      ...settings.custom.map((item) => {
        const style = validStyles.includes(item.style) ? item.style : 'memo'
        const presetStyle = modules.find((preset) => preset.style === style)
        return { ...item, style, en: presetStyle.en, empty: presetStyle.empty }
      }),
    ]
  } catch (error) {
    console.error('读取模块配置失败', error)
    return modules
  }
}

export const getModule = (type) => getModules().find((item) => item.type === type)

export function saveModule(fields, type = '') {
  const name = String(fields.name || '').trim().slice(0, 12)
  const description = String(fields.description || '').trim().slice(0, 30)
  if (!name) throw new Error('请填写模块名称')
  const settings = readModuleSettings()
  let saved

  if (type) {
    const preset = modules.find((item) => item.type === type)
    if (preset) {
      settings.overrides[type] = { name, description }
      saved = { ...preset, name, description }
    } else {
      const index = settings.custom.findIndex((item) => item.type === type)
      if (index < 0) throw new Error('模块不存在')
      const existing = settings.custom[index]
      const style = validStyles.includes(fields.style) ? fields.style : (existing.style || 'memo')
      const presetStyle = modules.find((item) => item.style === style)
      saved = {
        ...existing, name, description, style,
        icon: validIcons.includes(fields.icon) ? fields.icon : existing.icon,
        tint: validTints.includes(fields.tint) ? fields.tint : existing.tint,
        en: presetStyle.en,
        empty: presetStyle.empty,
      }
      settings.custom.splice(index, 1, saved)
    }
  } else {
    const style = validStyles.includes(fields.style) ? fields.style : 'memo'
    const presetStyle = modules.find((item) => item.style === style)
    saved = {
      type: `custom_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      name,
      description,
      style,
      en: presetStyle.en,
      icon: validIcons.includes(fields.icon) ? fields.icon : '✦',
      tint: validTints.includes(fields.tint) ? fields.tint : 'blue',
      empty: presetStyle.empty,
    }
    settings.custom.push(saved)
  }

  uni.setStorageSync(moduleStorageKey, settings)
  return saved
}

export function deleteModule(type) {
  const settings = readModuleSettings()
  const previous = { overrides: { ...settings.overrides }, custom: [...settings.custom], hidden: [...settings.hidden] }
  if (modules.some((item) => item.type === type)) {
    if (settings.hidden.includes(type)) throw new Error('模块不存在')
    settings.hidden.push(type)
    delete settings.overrides[type]
  } else {
    const index = settings.custom.findIndex((item) => item.type === type)
    if (index < 0) throw new Error('模块不存在')
    settings.custom.splice(index, 1)
  }

  uni.setStorageSync(moduleStorageKey, settings)
  try {
    uni.removeStorageSync(PREFIX + type)
  } catch (error) {
    uni.setStorageSync(moduleStorageKey, previous)
    throw error
  }
}

function readItems(type) {
  const stored = uni.getStorageSync(PREFIX + type)
  if (stored === '' || stored === undefined || stored === null) return []
  if (!Array.isArray(stored)) throw new Error('本地数据格式异常')
  return stored.filter((item) => item && item.id)
}

export function getItems(type) {
  if (!getModule(type)) return []
  try {
    return readItems(type)
  } catch (error) {
    console.error('读取本地内容失败', error)
    return []
  }
}

export const getItem = (type, id) => getItems(type).find((item) => item.id === id)

export function saveItem(type, fields, id = '') {
  if (!getModule(type)) throw new Error('未知模块')
  const items = readItems(type)
  const index = items.findIndex((item) => item.id === id)
  const now = new Date().toISOString()
  const item = {
    ...(index >= 0 ? items[index] : { id: `${Date.now()}_${Math.random().toString(36).slice(2, 9)}`, createdAt: now }),
    ...fields,
    updatedAt: now,
  }
  if (index >= 0) items.splice(index, 1, item)
  else items.unshift(item)
  uni.setStorageSync(PREFIX + type, items)
  return item
}

export function deleteItem(type, id) {
  if (!getModule(type)) throw new Error('未知模块')
  const items = readItems(type)
  uni.setStorageSync(PREFIX + type, items.filter((item) => item.id !== id))
}

export function formatDate(value) {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return `${date.getFullYear()}/${String(date.getMonth() + 1).padStart(2, '0')}/${String(date.getDate()).padStart(2, '0')}`
}
