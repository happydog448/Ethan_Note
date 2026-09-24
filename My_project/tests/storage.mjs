import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const storage = new Map()
globalThis.uni = {
  getStorageSync: (key) => storage.get(key) ?? '',
  setStorageSync: (key, value) => storage.set(key, structuredClone(value)),
  removeStorageSync: (key) => storage.delete(key),
}

const source = readFileSync(new URL('../src/data/local.js', import.meta.url), 'utf8')
const { modules, getModules, getModule, saveModule, deleteModule, getItems, getItem, saveItem, deleteItem, getHomeCopy, saveHomeCopy } = await import(
  `data:text/javascript,${encodeURIComponent(source)}`
)

for (const module of modules) {
  const created = saveItem(module.type, { title: '第一条', content: '本地内容' })
  assert.equal(getItem(module.type, created.id).content, '本地内容')
  saveItem(module.type, { title: '修改后' }, created.id)
  assert.equal(getItems(module.type).length, 1)
  assert.equal(getItem(module.type, created.id).title, '修改后')
  deleteItem(module.type, created.id)
  assert.equal(getItems(module.type).length, 0)
}

saveModule({ name: '随手记', description: '新的说明' }, 'memo')
assert.equal(getModule('memo').name, '随手记')
assert.equal(getModules().length, 4)

const custom = saveModule({ name: '阅读清单', description: '记录读过的书', icon: '✿', tint: 'pink' })
assert.equal(getModules().length, 5)
assert.equal(getModule(custom.type).description, '记录读过的书')
const customRecord = saveItem(custom.type, { title: '第一本书', content: '读后感' })
assert.equal(getItem(custom.type, customRecord.id).title, '第一本书')
saveModule({ name: '我的阅读', description: '读书笔记' }, custom.type)
assert.equal(getModule(custom.type).name, '我的阅读')
assert.equal(getItem(custom.type, customRecord.id).content, '读后感')

for (const preset of modules) {
  const styled = saveModule({ name: `${preset.name}副本`, description: '', style: preset.type, icon: preset.icon, tint: preset.tint })
  assert.equal(getModule(styled.type).style, preset.type)
  assert.equal(getModule(styled.type).icon, preset.icon)
  assert.equal(getModule(styled.type).description, '')
  const record = saveItem(styled.type, { title: '测试记录', done: false, mood: '开心', fulfilled: false })
  assert.equal(getItem(styled.type, record.id).title, '测试记录')
  deleteModule(styled.type)
}

const olderCustom = saveModule({ name: '旧模块', description: '' })
const settings = storage.get('my_space_v1_modules')
delete settings.custom.find((item) => item.type === olderCustom.type).style
storage.set('my_space_v1_modules', settings)
assert.equal(getModule(olderCustom.type).style, 'memo')
assert.equal(getModule(olderCustom.type).en, 'NOTES')
deleteModule(olderCustom.type)

saveHomeCopy('greeting', { title: '新的问候', description: '' })
saveHomeCopy('hero', { title: '新的卡片标题', description: '新的卡片说明' })
assert.equal(getHomeCopy().greeting.title, '新的问候')
assert.equal(getHomeCopy().greeting.description, '')
assert.equal(getHomeCopy().hero.description, '新的卡片说明')

deleteModule(custom.type)
assert.equal(getModule(custom.type), undefined)
assert.equal(storage.has(`my_space_v1_${custom.type}`), false)
assert.equal(getModules().length, 4)

const memoRecord = saveItem('memo', { title: '将随模块删除' })
assert.equal(getItem('memo', memoRecord.id).title, '将随模块删除')
deleteModule('memo')
assert.equal(getModule('memo'), undefined)
assert.equal(storage.has('my_space_v1_memo'), false)
assert.equal(getModules().length, 3)

console.log('四种模块样式、首页文字和本地记录读写均通过')
