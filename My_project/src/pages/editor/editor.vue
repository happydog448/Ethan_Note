<template>
  <view class="page-shell editor-page">
    <view class="toolbar rise-in">
      <view class="round-button tap-effect" hover-class="tap-effect--pressed" @tap="goBack"><text class="back-symbol">‹</text></view>
      <text class="toolbar-title">{{ id ? '编辑' : '新建' }}{{ module.name }}</text>
      <view v-if="id" class="round-button delete-button tap-effect" hover-class="tap-effect--pressed" @tap="confirmDelete"><text>删</text></view>
      <view v-else class="toolbar-spacer"></view>
    </view>

    <view class="form-card panel rise-in">
      <view class="form-heading" :class="'theme-' + module.tint"><view class="form-icon">{{ module.icon }}</view><view><text class="form-kicker">{{ module.en }}</text><text class="form-title">记录一点新鲜事</text></view></view>

      <view class="field"><text class="field-label">标题 <text class="required">*</text></text><input v-model="form.title" class="title-input" maxlength="50" :placeholder="titlePlaceholder" placeholder-class="placeholder" /></view>
      <view class="field content-field"><text class="field-label">{{ moduleStyle === 'todo' ? '详细说明' : moduleStyle === 'diary' ? '今天想说的话' : '内容' }}</text><textarea v-model="form.content" class="content-input" maxlength="2000" :placeholder="contentPlaceholder" placeholder-class="placeholder" :show-confirm-bar="false" /><text class="counter">{{ form.content.length }}/2000</text></view>

      <view v-if="moduleStyle === 'memo'" class="extra-field"><text class="field-label">卡片颜色</text><view class="choice-row"><view v-for="color in colors" :key="color.key" class="color-choice tap-effect" :class="[color.key, { active: form.color === color.key }]" hover-class="tap-effect--pressed" @tap="form.color = color.key"><text v-if="form.color === color.key">✓</text></view></view></view>

      <view v-if="moduleStyle === 'todo'" class="extra-field"><text class="field-label">计划日期</text><picker mode="date" :value="form.date" @change="form.date = $event.detail.value"><view class="picker-value tap-effect" hover-class="tap-effect--pressed"><text>{{ form.date || '选择日期（可选）' }}</text><text>›</text></view></picker><view class="switch-row" @tap="form.done = !form.done"><view><text class="field-label">完成状态</text><text class="switch-hint">完成后仍会保存在列表中</text></view><switch :checked="form.done" color="#9485e7" @change="form.done = $event.detail.value" @tap.stop /></view></view>

      <view v-if="moduleStyle === 'diary'" class="extra-field"><text class="field-label">此刻心情</text><view class="mood-row"><view v-for="mood in moods" :key="mood" class="mood-chip tap-effect" :class="{ active: form.mood === mood }" hover-class="tap-effect--pressed" @tap="form.mood = mood">{{ mood }}</view></view></view>

      <view v-if="moduleStyle === 'wish'" class="extra-field"><text class="field-label">希望实现的日期</text><picker mode="date" :value="form.date" @change="form.date = $event.detail.value"><view class="picker-value tap-effect" hover-class="tap-effect--pressed"><text>{{ form.date || '选择日期（可选）' }}</text><text>›</text></view></picker><view class="switch-row" @tap="form.fulfilled = !form.fulfilled"><view><text class="field-label">已经实现</text><text class="switch-hint">给实现的小心愿打个勾</text></view><switch :checked="form.fulfilled" color="#9485e7" @change="form.fulfilled = $event.detail.value" @tap.stop /></view></view>
    </view>

    <text class="storage-tip">内容只保存在这台设备上</text>
    <button class="save-button tap-effect" hover-class="tap-effect--pressed" :disabled="saving" @tap="handleSave">{{ saving ? '保存中…' : '保存记录' }}</button>
  </view>
</template>

<script setup>
import { computed, reactive, ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { deleteItem, getItem, getModule, saveItem } from '../../data/local'

const type = ref('memo')
const id = ref('')
const saving = ref(false)
const module = computed(() => getModule(type.value) || getModule('memo'))
const moduleStyle = computed(() => module.value?.style || 'memo')
const form = reactive({ title: '', content: '', color: 'blue', date: '', done: false, mood: '平静', fulfilled: false })
const colors = [{ key: 'blue' }, { key: 'purple' }, { key: 'pink' }, { key: 'peach' }]
const moods = ['开心', '平静', '疲惫', '难过', '期待']
const titlePlaceholder = computed(() => ({ memo: '给这条备忘录起个标题', todo: '准备完成什么事？', diary: '为今天起个标题', wish: '写下你的心愿' })[moduleStyle.value])
const contentPlaceholder = computed(() => ({ memo: '记录此刻的想法…', todo: '补充一点细节，方便以后查看…', diary: '今天发生了什么？', wish: '描述一下你的期待…' })[moduleStyle.value])

onLoad((options) => {
  type.value = getModule(options?.type) ? options.type : 'memo'
  id.value = options?.id ? decodeURIComponent(options.id) : ''
  if (!id.value) return
  const item = getItem(type.value, id.value)
  if (!item) {
    uni.showToast({ title: '记录不存在', icon: 'none' })
    setTimeout(goBack, 600)
    return
  }
  Object.keys(form).forEach((key) => { if (item[key] !== undefined) form[key] = item[key] })
})

function goBack() {
  if (getCurrentPages().length > 1) uni.navigateBack()
  else uni.reLaunch({ url: '/pages/index/index' })
}

function handleSave() {
  if (saving.value) return
  const title = form.title.trim()
  if (!title) return uni.showToast({ title: '请填写标题', icon: 'none' })
  saving.value = true
  try {
    const saved = saveItem(type.value, { ...form, title, content: form.content.trim() }, id.value)
    id.value = saved.id
    uni.showToast({ title: '保存成功', icon: 'success' })
    setTimeout(goBack, 450)
  } catch (error) {
    console.error('保存失败', error)
    uni.showToast({ title: '保存失败，请检查设备存储空间', icon: 'none' })
    saving.value = false
  }
}

function confirmDelete() {
  uni.showModal({
    title: '删除记录',
    content: '确定删除这条记录吗？删除后无法恢复。',
    confirmText: '删除',
    confirmColor: '#d77b98',
    success: ({ confirm }) => {
      if (!confirm) return
      try {
        deleteItem(type.value, id.value)
        uni.showToast({ title: '已删除', icon: 'none' })
        setTimeout(goBack, 350)
      } catch (error) {
        console.error('删除失败', error)
        uni.showToast({ title: '删除失败', icon: 'none' })
      }
    },
  })
}
</script>

<style scoped>
.editor-page { padding-bottom: calc(env(safe-area-inset-bottom) + 170rpx); }
.toolbar { display: flex; height: 74rpx; align-items: center; justify-content: space-between; }
.round-button { display: flex; width: 70rpx; height: 70rpx; border-radius: 22rpx; align-items: center; justify-content: center; background: rgba(255,255,255,.76); box-shadow: 0 8rpx 24rpx rgba(91,94,151,.1); color: #5b607e; font-size: 37rpx; }
.back-symbol { margin-top: -12rpx; font-size: 53rpx; }
.delete-button { color: #d77b98; font-size: 34rpx; }
.toolbar-spacer { width: 70rpx; }
.toolbar-title { color: #545a77; font-size: 24rpx; font-weight: 700; }
.form-card { margin-top: 36rpx; padding: 36rpx 33rpx 43rpx; animation-delay: 50ms; }
.form-heading { display: flex; align-items: center; gap: 20rpx; padding-bottom: 35rpx; border-bottom: 1rpx solid #eef0f6; }
.form-icon { display: flex; width: 72rpx; height: 72rpx; border-radius: 22rpx; align-items: center; justify-content: center; font-size: 39rpx; }
.theme-blue .form-icon { background: #e4eeff; color: #709eea; }
.theme-purple .form-icon { background: #eee8ff; color: #9780df; }
.theme-pink .form-icon { background: #ffebf4; color: #d982b1; }
.theme-peach .form-icon { background: #fff0e7; color: #dfa679; }
.form-kicker { display: block; color: #a9acc0; font-size: 17rpx; font-weight: 700; letter-spacing: 3rpx; }
.form-title { display: block; margin-top: 4rpx; color: #4e536f; font-size: 26rpx; font-weight: 700; }
.field { margin-top: 33rpx; }
.field-label { display: block; color: #545a77; font-size: 24rpx; font-weight: 700; }
.required { color: #d88bab; }
.title-input { width: 100%; height: 78rpx; margin-top: 12rpx; padding: 0 18rpx; border: 1rpx solid #e6e9f5; border-radius: 19rpx; background: #f9faff; color: #444963; font-size: 25rpx; }
.placeholder { color: #b9bccd; }
.content-field { position: relative; }
.content-input { width: 100%; height: 310rpx; margin-top: 14rpx; padding: 19rpx; border: 1rpx solid #e6e9f5; border-radius: 19rpx; background: #f9faff; color: #505571; font-size: 24rpx; line-height: 1.6; }
.counter { position: absolute; right: 16rpx; bottom: 14rpx; color: #b5b9ca; font-size: 18rpx; }
.extra-field { margin-top: 34rpx; padding-top: 30rpx; border-top: 1rpx solid #eef0f6; }
.choice-row { display: flex; gap: 20rpx; margin-top: 20rpx; }
.color-choice { display: flex; width: 53rpx; height: 53rpx; border: 4rpx solid white; border-radius: 50%; align-items: center; justify-content: center; box-shadow: 0 0 0 1rpx #e5e7ef; color: white; font-size: 24rpx; }
.color-choice.active { box-shadow: 0 0 0 3rpx #a9a6d9; }
.color-choice.blue { background: #8eb8f4; }.color-choice.purple { background: #a990e5; }.color-choice.pink { background: #e8a2c3; }.color-choice.peach { background: #efba93; }
.picker-value { display: flex; height: 78rpx; margin-top: 16rpx; padding: 0 18rpx; border: 1rpx solid #e6e9f5; border-radius: 19rpx; align-items: center; justify-content: space-between; background: #f9faff; color: #858aa3; font-size: 23rpx; }
.picker-value text:last-child { font-size: 31rpx; }
.switch-row { display: flex; margin-top: 30rpx; align-items: center; justify-content: space-between; }
.switch-hint { display: block; margin-top: 6rpx; color: #a9adbd; font-size: 19rpx; }
.mood-row { display: flex; flex-wrap: wrap; gap: 13rpx; margin-top: 18rpx; }
.mood-chip { padding: 13rpx 23rpx; border: 1rpx solid #e9eaf5; border-radius: 25rpx; background: #f9f9fe; color: #8b8fa7; font-size: 21rpx; }
.mood-chip.active { border-color: #dbb3dc; background: #fbeef9; color: #b96aa5; }
.storage-tip { display: block; margin-top: 25rpx; text-align: center; color: #a8aabc; font-size: 19rpx; }
.save-button { position: fixed; bottom: calc(env(safe-area-inset-bottom) + 39rpx); left: 50%; z-index: 5; width: 310rpx; height: 88rpx; margin: 0; border-radius: 46rpx; color: white; background: linear-gradient(110deg, #81acf1, #a782e5); box-shadow: 0 17rpx 33rpx rgba(106,99,184,.27); font-size: 26rpx; font-weight: 700; line-height: 88rpx; transform: translateX(-50%); }
.save-button:active, .save-button.tap-effect--pressed { transform: translateX(-50%) scale(.96); opacity: .85; }
.save-button[disabled] { opacity: .65; }
</style>
