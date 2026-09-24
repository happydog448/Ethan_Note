<template>
  <view class="page-shell home-page">
    <view class="top-line rise-in">
      <view class="home-copy-target tap-effect" hover-class="tap-effect--pressed" @tap="openCopyDialog('greeting')">
        <text class="headline">{{ homeCopy.greeting.title }}</text>
        <text v-if="homeCopy.greeting.description" class="subline">{{ homeCopy.greeting.description }}</text>
      </view>
      <view class="date-pill"><text>{{ dateDay }}</text><text class="date-month">{{ dateMonth }}</text></view>
    </view>

    <view class="hero rise-in">
      <view class="hero-orb hero-orb-one"></view>
      <view class="hero-orb hero-orb-two"></view>
      <view class="hero-text-target tap-effect" hover-class="tap-effect--pressed" @tap="openCopyDialog('hero')">
        <text class="hero-title">{{ homeCopy.hero.title }}</text>
        <text v-if="homeCopy.hero.description" class="hero-copy">{{ homeCopy.hero.description }}</text>
      </view>
      <view class="hero-stats">
        <view><text class="stat-number">{{ totalCount }}</text><text class="stat-caption">条记录</text></view>
        <view class="stat-divider"></view>
        <view><text class="stat-number">{{ pendingCount }}</text><text class="stat-caption">项待完成</text></view>
      </view>
    </view>

    <view class="section-heading rise-in">
      <text class="section-title">我的小模块</text>
      <text class="section-count">{{ String(moduleList.length).padStart(2, '0') }} MODULES</text>
    </view>

    <view class="module-grid">
      <view v-for="(module, index) in moduleList" :key="module.type"
        class="module-card panel tap-effect rise-in" :class="'theme-' + module.tint"
        :style="{ animationDelay: `${index * 65}ms` }" hover-class="tap-effect--pressed"
        @tap="handleModuleTap(module.type)" @longpress.stop="confirmDeleteModule(module)">
        <view class="module-top"><view class="module-icon"><text>{{ module.icon }}</text></view></view>
        <view class="module-edit-target" @tap.stop="handleModuleTextTap(module)">
          <text class="module-name">{{ module.name }}</text>
          <text v-if="module.description" class="module-description">{{ module.description }}</text>
        </view>
        <view class="module-footer"><text>{{ counts[module.type] || 0 }} 条记录</text></view>
      </view>
    </view>

    <view class="section-heading recent-heading rise-in">
      <view><text class="section-title">最近记录</text><text class="section-note">长按记录可删除</text></view>
      <view class="add-module-button tap-effect" hover-class="tap-effect--pressed" aria-label="新建模块" @tap="openModuleDialog()"><text>＋</text></view>
    </view>
    <view v-if="recent.length" class="recent-list panel rise-in">
      <view v-for="(item, index) in recent" :key="item.type + item.id" class="recent-row tap-effect"
        :class="{ 'row-border': index < recent.length - 1 }" hover-class="tap-effect--pressed"
        @tap="handleRecentTap(item)" @longpress.stop="confirmDeleteRecent(item)">
        <view class="recent-icon" :class="'theme-' + getModule(item.type).tint">{{ getModule(item.type).icon }}</view>
        <view class="recent-copy"><text class="recent-title">{{ item.title || '无标题' }}</text><text class="recent-meta">{{ getModule(item.type).name }} · {{ formatDate(item.updatedAt) }}</text></view>
        <text class="recent-chevron">›</text>
      </view>
    </view>
    <view v-else class="empty-recent panel rise-in"><text class="empty-sparkle">✦</text><text>{{ moduleList.length ? '还没有记录，点击上方模块开始吧' : '点击右上角 + 添加模块吧' }}</text></view>

    <text class="privacy-note">仅保存在此设备 · 无需登录</text>

    <view v-if="dialogOpen" class="dialog-mask" @tap="closeModuleDialog">
      <view class="module-dialog rise-in" @tap.stop>
        <view class="dialog-heading"><text class="dialog-title">{{ editingType ? '编辑模块' : '新建模块' }}</text><text class="dialog-close tap-effect" @tap="closeModuleDialog">×</text></view>
        <text class="dialog-hint">{{ editingType ? '修改首页卡片的信息' : '为自己的新模块取个名字' }}</text>
        <text class="dialog-label">模块名称</text>
        <input v-model="draft.name" class="dialog-input" maxlength="12" placeholder="例如：阅读清单" placeholder-class="dialog-placeholder" />
        <text class="dialog-label">模块说明</text>
        <input v-model="draft.description" class="dialog-input" maxlength="30" placeholder="写一句简短说明（可选）" placeholder-class="dialog-placeholder" />
        <template v-if="canChangeModuleStyle">
          <text class="dialog-label">模块样式</text>
          <view class="style-choices">
            <view v-for="style in styleOptions" :key="style.type" class="style-choice tap-effect"
              :class="{ chosen: draft.style === style.type }" hover-class="tap-effect--pressed" @tap="chooseModuleStyle(style)">
              <text class="style-choice-icon">{{ style.icon }}</text><text>{{ style.name }}样式</text>
            </view>
          </view>
          <text class="dialog-label">选择图标</text>
          <view class="dialog-choices"><view v-for="icon in iconOptions" :key="icon" class="icon-choice tap-effect" :class="{ chosen: draft.icon === icon }" hover-class="tap-effect--pressed" @tap="draft.icon = icon">{{ icon }}</view></view>
          <text class="dialog-label">卡片颜色</text>
          <view class="dialog-choices"><view v-for="tint in tintOptions" :key="tint" class="tint-choice tap-effect" :class="[tint, { chosen: draft.tint === tint }]" hover-class="tap-effect--pressed" @tap="draft.tint = tint"><text v-if="draft.tint === tint">✓</text></view></view>
        </template>
        <view class="dialog-actions"><view class="dialog-cancel tap-effect" hover-class="tap-effect--pressed" @tap="closeModuleDialog">取消</view><view class="dialog-save tap-effect" hover-class="tap-effect--pressed" @tap="handleSaveModule">保存</view></view>
      </view>
    </view>

    <view v-if="copyDialogOpen" class="dialog-mask" @tap="closeCopyDialog">
      <view class="module-dialog rise-in" @tap.stop>
        <view class="dialog-heading"><text class="dialog-title">编辑{{ copySection === 'greeting' ? '顶部文字' : '紫色卡片文字' }}</text><text class="dialog-close tap-effect" @tap="closeCopyDialog">×</text></view>
        <text class="dialog-hint">点击保存后会显示在首页</text>
        <text class="dialog-label">标题</text>
        <input v-model="copyDraft.title" class="dialog-input" maxlength="30" placeholder="请输入标题" placeholder-class="dialog-placeholder" />
        <text class="dialog-label">说明（可选）</text>
        <textarea v-model="copyDraft.description" class="dialog-textarea" maxlength="100" placeholder="不填写就不会显示说明" placeholder-class="dialog-placeholder" />
        <view class="dialog-actions"><view class="dialog-cancel tap-effect" hover-class="tap-effect--pressed" @tap="closeCopyDialog">取消</view><view class="dialog-save tap-effect" hover-class="tap-effect--pressed" @tap="handleSaveCopy">保存</view></view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed, reactive, ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { modules, getModules, getItems, getModule, saveModule, deleteModule, deleteItem, getHomeCopy, saveHomeCopy, formatDate } from '../../data/local'

const moduleList = ref(getModules())
const homeCopy = ref(getHomeCopy())
const counts = ref({})
const recent = ref([])
const pendingCount = ref(0)
const dialogOpen = ref(false)
const editingType = ref('')
const draft = reactive({ name: '', description: '', style: 'memo', icon: '✎', tint: 'blue' })
const styleOptions = modules.map(({ type, name, icon, tint }) => ({ type, name, icon, tint }))
const iconOptions = ['✎', '✓', '☼', '☆', '✦', '♡', '☕', '✿', '♫', '◈']
const tintOptions = ['blue', 'purple', 'pink', 'peach']
const canChangeModuleStyle = computed(() => !editingType.value || editingType.value.startsWith('custom_'))
const copyDialogOpen = ref(false)
const copySection = ref('greeting')
const copyDraft = reactive({ title: '', description: '' })
const totalCount = computed(() => Object.values(counts.value).reduce((sum, count) => sum + count, 0))
const currentDate = new Date()
const dateDay = String(currentDate.getDate()).padStart(2, '0')
const dateMonth = `${currentDate.getMonth() + 1}月`
let suppressedTap = { key: '', until: 0 }

function refreshHome() {
  const all = []
  const nextCounts = {}
  moduleList.value = getModules()
  homeCopy.value = getHomeCopy()
  pendingCount.value = 0
  moduleList.value.forEach((module) => {
    const items = getItems(module.type)
    nextCounts[module.type] = items.length
    all.push(...items.map((item) => ({ ...item, type: module.type })))
    if (module.style === 'todo') pendingCount.value += items.filter((item) => !item.done).length
  })
  counts.value = nextCounts
  recent.value = all.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)).slice(0, 3)
}

onShow(refreshHome)

function markLongPress(key) { suppressedTap = { key, until: Date.now() + 800 } }
function isSuppressed(key) { return suppressedTap.key === key && Date.now() < suppressedTap.until }
function handleModuleTap(type) {
  if (!isSuppressed(type)) uni.navigateTo({ url: `/pages/module/list?type=${type}` })
}
function handleModuleTextTap(module) {
  if (!isSuppressed(module.type)) openModuleDialog(module)
}
function handleRecentTap(item) {
  if (!isSuppressed(`${item.type}:${item.id}`)) {
    uni.navigateTo({ url: `/pages/editor/editor?type=${item.type}&id=${encodeURIComponent(item.id)}` })
  }
}

function confirmDeleteModule(module) {
  markLongPress(module.type)
  const count = counts.value[module.type] || 0
  uni.showModal({
    title: '删除小模块',
    content: count
      ? `确定删除“${module.name}”吗？其中的 ${count} 条记录也会一起删除，无法恢复。`
      : `确定删除“${module.name}”吗？删除后无法恢复。`,
    confirmText: '删除',
    confirmColor: '#d77b98',
    success: ({ confirm }) => {
      if (!confirm) return
      try {
        deleteModule(module.type)
        refreshHome()
        uni.showToast({ title: '模块已删除', icon: 'none' })
      } catch (error) {
        uni.showToast({ title: error.message || '删除失败', icon: 'none' })
      }
    },
  })
}

function confirmDeleteRecent(item) {
  markLongPress(`${item.type}:${item.id}`)
  uni.showModal({
    title: '删除最近记录',
    content: `确定删除“${item.title || '无标题'}”吗？删除后无法恢复。`,
    confirmText: '删除',
    confirmColor: '#d77b98',
    success: ({ confirm }) => {
      if (!confirm) return
      try {
        deleteItem(item.type, item.id)
        refreshHome()
        uni.showToast({ title: '记录已删除', icon: 'none' })
      } catch (error) {
        uni.showToast({ title: error.message || '删除失败', icon: 'none' })
      }
    },
  })
}

function openModuleDialog(module) {
  editingType.value = module?.type || ''
  draft.name = module?.name || ''
  draft.description = module?.description || ''
  draft.style = module?.style || 'memo'
  draft.icon = module?.icon || '✎'
  draft.tint = module?.tint || 'blue'
  dialogOpen.value = true
}

function closeModuleDialog() { dialogOpen.value = false }

function chooseModuleStyle(style) {
  draft.style = style.type
  if (!editingType.value) {
    draft.icon = style.icon
    draft.tint = style.tint
  }
}

function handleSaveModule() {
  if (!draft.name.trim()) return uni.showToast({ title: '请填写模块名称', icon: 'none' })
  try {
    saveModule({ ...draft }, editingType.value)
    dialogOpen.value = false
    refreshHome()
    uni.showToast({ title: editingType.value ? '修改成功' : '添加成功', icon: 'success' })
  } catch (error) {
    uni.showToast({ title: error.message || '保存失败', icon: 'none' })
  }
}

function openCopyDialog(section) {
  copySection.value = section
  copyDraft.title = homeCopy.value[section].title
  copyDraft.description = homeCopy.value[section].description
  copyDialogOpen.value = true
}

function closeCopyDialog() { copyDialogOpen.value = false }

function handleSaveCopy() {
  try {
    homeCopy.value = saveHomeCopy(copySection.value, { ...copyDraft })
    copyDialogOpen.value = false
    uni.showToast({ title: '保存成功', icon: 'success' })
  } catch (error) {
    uni.showToast({ title: error.message || '保存失败', icon: 'none' })
  }
}
</script>

<style scoped>
.home-page { padding-bottom: calc(env(safe-area-inset-bottom) + 70rpx); }
.top-line { display: flex; align-items: flex-start; justify-content: space-between; gap: 15rpx; }
.home-copy-target { min-width: 0; flex: 1; border-radius: 12rpx; }
.headline { display: block; color: #353a57; font-size: 42rpx; font-weight: 750; line-height: 1.35; }
.subline { display: block; margin-top: 11rpx; color: #898da7; font-size: 23rpx; }
.date-pill { display: flex; flex: none; width: 80rpx; height: 90rpx; border-radius: 23rpx; align-items: center; justify-content: center; flex-direction: column; background: rgba(255,255,255,.65); box-shadow: 0 10rpx 30rpx rgba(105,110,173,.1); color: #59607f; font-size: 33rpx; font-weight: 750; }
.date-month { margin-top: 1rpx; font-size: 17rpx; font-weight: 600; }
.hero { position: relative; min-height: 280rpx; margin-top: 48rpx; padding: 37rpx 40rpx; overflow: hidden; border-radius: 36rpx; background: linear-gradient(120deg, #839df4 0%, #a68ae9 57%, #c092de 100%); box-shadow: 0 23rpx 50rpx rgba(124,110,203,.25); color: white; animation-delay: 50ms; }
.hero-orb { position: absolute; border: 1rpx solid rgba(255,255,255,.24); border-radius: 50%; }
.hero-orb-one { top: -150rpx; right: -40rpx; width: 360rpx; height: 360rpx; background: rgba(255,255,255,.08); }
.hero-orb-two { right: 60rpx; bottom: -180rpx; width: 280rpx; height: 280rpx; }
.hero-text-target { position: relative; border-radius: 12rpx; }
.hero-title { position: relative; display: block; font-size: 37rpx; font-weight: 700; }
.hero-copy { position: relative; display: block; max-width: 440rpx; margin-top: 10rpx; font-size: 22rpx; line-height: 1.55; opacity: .88; }
.hero-stats { position: relative; display: flex; align-items: center; gap: 28rpx; margin-top: 30rpx; }
.hero-stats > view:not(.stat-divider) { display: flex; align-items: baseline; gap: 10rpx; }
.stat-number { font-size: 34rpx; font-weight: 750; }
.stat-caption { font-size: 19rpx; opacity: .84; }
.stat-divider { width: 1rpx; height: 29rpx; background: rgba(255,255,255,.46); }
.section-heading { display: flex; margin: 48rpx 4rpx 24rpx; align-items: flex-end; justify-content: space-between; animation-delay: 80ms; }
.section-title { display: block; font-size: 32rpx; font-weight: 720; color: #3c405b; }
.section-note { display: block; margin-top: 7rpx; font-size: 21rpx; color: #969ab0; }
.section-count { padding-bottom: 4rpx; font-size: 17rpx; letter-spacing: 2rpx; color: #aaaac1; }
.module-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 22rpx; }
.module-card { display: flex; min-width: 0; min-height: 280rpx; padding: 24rpx; flex-direction: column; }
.module-top { display: flex; align-items: flex-start; }
.module-icon { display: flex; width: 67rpx; height: 67rpx; border-radius: 22rpx; align-items: center; justify-content: center; font-size: 37rpx; font-weight: 600; }
.module-edit-target { min-width: 0; margin-top: 22rpx; padding: 2rpx 0; border-radius: 12rpx; }
.module-edit-target:active { background: rgba(231, 230, 250, .45); }
.module-name { display: block; overflow: hidden; color: #3c415b; font-size: 28rpx; font-weight: 700; text-overflow: ellipsis; white-space: nowrap; }
.module-description { display: block; margin-top: 7rpx; overflow: hidden; color: #989ab0; font-size: 19rpx; text-overflow: ellipsis; white-space: nowrap; }
.module-footer { display: flex; margin-top: auto; padding-top: 22rpx; align-items: center; color: #9c9fb6; font-size: 19rpx; }
.theme-blue .module-icon, .recent-icon.theme-blue { background: #e4efff; color: #709eea; }
.theme-purple .module-icon, .recent-icon.theme-purple { background: #eee8ff; color: #9a83df; }
.theme-pink .module-icon, .recent-icon.theme-pink { background: #ffebf4; color: #db83b3; }
.theme-peach .module-icon, .recent-icon.theme-peach { background: #fff0e7; color: #dfaa80; }
.recent-heading { margin-top: 48rpx; }
.add-module-button { display: flex; width: 80rpx; height: 80rpx; border: 2rpx solid rgba(255,255,255,.92); border-radius: 50%; outline: 5rpx solid rgba(159,145,232,.12); align-items: center; justify-content: center; background: linear-gradient(145deg, #83b1f7 0%, #9a95ee 55%, #b58ae5 100%); box-shadow: 0 13rpx 29rpx rgba(113,105,200,.28), inset 0 2rpx 0 rgba(255,255,255,.52), inset 0 -4rpx 9rpx rgba(106,78,173,.12); color: #fff; }
.add-module-button text { margin-top: -4rpx; font-size: 49rpx; font-weight: 300; line-height: 1; text-shadow: 0 2rpx 5rpx rgba(92,77,159,.18); transition: transform .2s ease; }
.add-module-button:active text, .add-module-button.tap-effect--pressed text { transform: rotate(90deg); }
.recent-list { overflow: hidden; padding: 0 24rpx; }
.recent-row { display: flex; min-height: 110rpx; align-items: center; gap: 19rpx; }
.row-border { border-bottom: 1rpx solid #eef0f8; }
.recent-icon { display: flex; width: 65rpx; height: 65rpx; border-radius: 20rpx; flex: none; align-items: center; justify-content: center; font-size: 31rpx; }
.recent-copy { display: flex; min-width: 0; flex: 1; flex-direction: column; gap: 5rpx; }
.recent-title { overflow: hidden; color: #4b4f6a; font-size: 24rpx; font-weight: 650; text-overflow: ellipsis; white-space: nowrap; }
.recent-meta { color: #a4a5b7; font-size: 19rpx; }
.recent-chevron { color: #b9b9c8; font-size: 36rpx; }
.empty-recent { display: flex; min-height: 170rpx; align-items: center; justify-content: center; gap: 14rpx; color: #9a9db1; font-size: 23rpx; }
.empty-sparkle { color: #aea3e2; font-size: 31rpx; }
.privacy-note { display: block; margin-top: 46rpx; text-align: center; color: #afb1c1; font-size: 19rpx; }
.dialog-mask { position: fixed; inset: 0; z-index: 20; display: flex; padding: calc(var(--status-bar-height, 0px) + 28rpx) 38rpx calc(env(safe-area-inset-bottom) + 28rpx); align-items: center; justify-content: center; background: rgba(37, 41, 71, .38); }
.module-dialog { width: 100%; max-height: 100%; padding: 36rpx; overflow-y: auto; border: 1rpx solid rgba(255,255,255,.9); border-radius: 33rpx; background: #fff; box-shadow: 0 25rpx 75rpx rgba(44,43,93,.24); }
.dialog-heading { display: flex; align-items: center; justify-content: space-between; }
.dialog-title { color: #3e435f; font-size: 32rpx; font-weight: 750; }
.dialog-close { display: flex; width: 47rpx; height: 47rpx; align-items: center; justify-content: center; color: #a0a3b7; font-size: 43rpx; line-height: 1; }
.dialog-hint { display: block; margin-top: 8rpx; color: #989cb1; font-size: 21rpx; }
.dialog-label { display: block; margin-top: 27rpx; color: #565b75; font-size: 23rpx; font-weight: 700; }
.dialog-input { width: 100%; height: 76rpx; margin-top: 13rpx; padding: 0 19rpx; border: 1rpx solid #e5e8f4; border-radius: 18rpx; background: #f8f9fe; color: #41465f; font-size: 24rpx; }
.dialog-textarea { width: 100%; height: 140rpx; margin-top: 13rpx; padding: 18rpx 19rpx; border: 1rpx solid #e5e8f4; border-radius: 18rpx; background: #f8f9fe; color: #41465f; font-size: 23rpx; line-height: 1.5; }
.dialog-placeholder { color: #b2b6c7; }
.style-choices { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 13rpx; margin-top: 16rpx; }
.style-choice { display: flex; min-width: 0; min-height: 76rpx; padding: 12rpx; border: 2rpx solid #e7e9f4; border-radius: 19rpx; align-items: center; gap: 9rpx; background: #f8f9fe; color: #7d829d; font-size: 20rpx; }
.style-choice.chosen { border-color: #a58ee9; background: #f2eeff; color: #7667c4; }
.style-choice-icon { display: flex; width: 39rpx; height: 39rpx; flex: none; align-items: center; justify-content: center; font-size: 28rpx; }
.dialog-choices { display: flex; flex-wrap: wrap; gap: 16rpx; margin-top: 16rpx; }
.icon-choice { display: flex; width: 59rpx; height: 59rpx; border: 2rpx solid #e7e9f4; border-radius: 18rpx; align-items: center; justify-content: center; background: #f8f9fe; color: #8c91ae; font-size: 32rpx; }
.icon-choice.chosen { border-color: #9b8aeb; background: #f0ecff; color: #8875d7; }
.tint-choice { display: flex; width: 51rpx; height: 51rpx; border: 4rpx solid white; border-radius: 50%; align-items: center; justify-content: center; box-shadow: 0 0 0 1rpx #e4e6f0; color: white; font-size: 23rpx; }
.tint-choice.chosen { box-shadow: 0 0 0 3rpx #aaa5da; }
.tint-choice.blue { background: #8eb8f4; }.tint-choice.purple { background: #a990e5; }.tint-choice.pink { background: #e8a2c3; }.tint-choice.peach { background: #efba93; }
.dialog-actions { display: flex; gap: 18rpx; margin-top: 38rpx; }
.dialog-cancel, .dialog-save { display: flex; height: 77rpx; border-radius: 21rpx; flex: 1; align-items: center; justify-content: center; font-size: 24rpx; font-weight: 700; }
.dialog-cancel { background: #f2f3fa; color: #83879e; }
.dialog-save { background: linear-gradient(110deg, #83abf1, #a782e5); box-shadow: 0 10rpx 25rpx rgba(118,102,193,.2); color: white; }
</style>
