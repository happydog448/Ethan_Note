<template>
  <view class="page-shell list-page">
    <view class="toolbar rise-in">
      <view class="back-button tap-effect" hover-class="tap-effect--pressed" @tap="goBack"><text>‹</text></view>
      <text class="toolbar-label">{{ module.en }}</text>
      <view class="toolbar-spacer"></view>
    </view>

    <view class="list-header rise-in" :class="'theme-' + module.tint">
      <view class="header-icon">{{ module.icon }}</view>
      <text class="list-title">{{ module.name }}</text>
      <text class="list-subtitle">{{ module.description ? module.description + ' · ' : '' }}共 {{ items.length }} 条</text>
    </view>

    <view v-if="moduleStyle === 'todo'" class="filter-row rise-in">
      <view v-for="option in filters" :key="option.key" class="filter-chip tap-effect"
        :class="{ selected: filter === option.key }" hover-class="tap-effect--pressed" @tap="filter = option.key">
        {{ option.label }}
      </view>
    </view>

    <view v-if="visibleItems.length" class="entry-list">
      <view v-for="(item, index) in visibleItems" :key="item.id" class="entry-card panel tap-effect rise-in"
        :style="{ animationDelay: `${index * 45}ms` }" hover-class="tap-effect--pressed" @tap="openEditor(item.id)">
        <view class="entry-marker" :class="'theme-' + module.tint">{{ moduleStyle === 'todo' ? (item.done ? '✓' : '○') : module.icon }}</view>
        <view class="entry-main">
          <view class="entry-title-row"><text class="entry-title" :class="{ finished: moduleStyle === 'todo' && item.done }">{{ item.title || '无标题' }}</text><text class="entry-chevron">›</text></view>
          <text v-if="item.content" class="entry-content">{{ item.content }}</text>
          <view class="entry-meta">
            <text>{{ formatDate(item.updatedAt) }}</text>
            <text v-if="moduleStyle === 'todo'">{{ item.done ? '已完成' : item.date ? `计划 ${item.date}` : '待完成' }}</text>
            <text v-if="moduleStyle === 'diary'">{{ item.mood || '平静' }}</text>
            <text v-if="moduleStyle === 'wish'">{{ item.fulfilled ? '已实现 ✨' : '期待实现' }}</text>
          </view>
        </view>
      </view>
    </view>
    <view v-else class="empty-state rise-in">
      <view class="empty-symbol" :class="'theme-' + module.tint">{{ module.icon }}</view>
      <text>{{ moduleStyle === 'todo' && filter !== 'all' ? '这里暂时没有内容' : module.empty }}</text>
      <text class="empty-sub">点击下方按钮，开始记录</text>
    </view>

    <view class="add-button tap-effect" hover-class="tap-effect--pressed" @tap="openEditor()"><text>＋</text><text>新建{{ module.name }}</text></view>
  </view>
</template>

<script setup>
import { computed, ref } from 'vue'
import { onLoad, onShow } from '@dcloudio/uni-app'
import { getItems, getModule, formatDate } from '../../data/local'

const type = ref('memo')
const module = computed(() => getModule(type.value) || getModule('memo'))
const moduleStyle = computed(() => module.value?.style || 'memo')
const items = ref([])
const filter = ref('all')
const filters = [
  { key: 'all', label: '全部' },
  { key: 'pending', label: '待完成' },
  { key: 'done', label: '已完成' },
]
const visibleItems = computed(() => {
  const filtered = items.value.filter((item) => filter.value === 'all' || (filter.value === 'done' ? item.done : !item.done))
  return [...filtered].sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
})

onLoad((options) => { type.value = getModule(options?.type) ? options.type : 'memo' })
onShow(() => { items.value = getItems(type.value) })

function goBack() {
  if (getCurrentPages().length > 1) uni.navigateBack()
  else uni.reLaunch({ url: '/pages/index/index' })
}

function openEditor(id = '') {
  const query = `type=${type.value}${id ? `&id=${encodeURIComponent(id)}` : ''}`
  uni.navigateTo({ url: `/pages/editor/editor?${query}` })
}
</script>

<style scoped>
.list-page { padding-bottom: calc(env(safe-area-inset-bottom) + 180rpx); }
.toolbar { display: flex; height: 77rpx; align-items: center; justify-content: space-between; }
.back-button { display: flex; width: 69rpx; height: 69rpx; border-radius: 22rpx; align-items: center; justify-content: center; background: rgba(255,255,255,.72); box-shadow: 0 8rpx 24rpx rgba(91,94,151,.1); color: #5b607e; font-size: 53rpx; line-height: 1; }
.back-button text { margin-top: -11rpx; }
.toolbar-label { color: #9ca0b9; font-size: 19rpx; font-weight: 700; letter-spacing: 4rpx; }
.toolbar-spacer { width: 69rpx; }
.list-header { margin: 43rpx 5rpx 45rpx; animation-delay: 50ms; }
.header-icon { display: flex; width: 88rpx; height: 88rpx; border-radius: 27rpx; align-items: center; justify-content: center; font-size: 46rpx; }
.list-title { display: block; margin-top: 22rpx; color: #373c58; font-size: 48rpx; font-weight: 750; }
.list-subtitle { display: block; margin-top: 9rpx; color: #9699ad; font-size: 24rpx; }
.theme-blue.header-icon, .theme-blue .header-icon, .entry-marker.theme-blue, .empty-symbol.theme-blue { background: #e1edff; color: #719de9; }
.theme-purple .header-icon, .entry-marker.theme-purple, .empty-symbol.theme-purple { background: #ece6ff; color: #947bdf; }
.theme-pink .header-icon, .entry-marker.theme-pink, .empty-symbol.theme-pink { background: #ffebf4; color: #d982ad; }
.theme-peach .header-icon, .entry-marker.theme-peach, .empty-symbol.theme-peach { background: #ffefe4; color: #dfaa7c; }
.filter-row { display: flex; gap: 16rpx; margin-bottom: 27rpx; }
.filter-chip { padding: 13rpx 27rpx; border-radius: 24rpx; background: rgba(255,255,255,.75); color: #989bb1; font-size: 22rpx; }
.filter-chip.selected { background: #9186e8; box-shadow: 0 9rpx 20rpx rgba(125,110,211,.2); color: white; }
.entry-list { display: flex; flex-direction: column; gap: 20rpx; }
.entry-card { display: flex; min-height: 136rpx; padding: 25rpx; align-items: flex-start; gap: 19rpx; }
.entry-marker { display: flex; width: 62rpx; height: 62rpx; border-radius: 19rpx; flex: none; align-items: center; justify-content: center; font-size: 30rpx; }
.entry-main { min-width: 0; flex: 1; }
.entry-title-row { display: flex; align-items: center; justify-content: space-between; }
.entry-title { overflow: hidden; color: #41465f; font-size: 27rpx; font-weight: 700; text-overflow: ellipsis; white-space: nowrap; }
.entry-title.finished { color: #a5a7b6; text-decoration: line-through; }
.entry-chevron { margin-left: 15rpx; color: #c0c1cd; font-size: 31rpx; }
.entry-content { display: -webkit-box; margin-top: 8rpx; overflow: hidden; color: #9699aa; font-size: 21rpx; line-height: 1.45; -webkit-box-orient: vertical; -webkit-line-clamp: 2; }
.entry-meta { display: flex; margin-top: 15rpx; justify-content: space-between; color: #aaaebe; font-size: 19rpx; }
.empty-state { display: flex; min-height: 340rpx; align-items: center; justify-content: center; flex-direction: column; gap: 18rpx; color: #777e9b; font-size: 24rpx; }
.empty-symbol { display: flex; width: 100rpx; height: 100rpx; margin-bottom: 8rpx; border-radius: 33rpx; align-items: center; justify-content: center; font-size: 53rpx; }
.empty-sub { color: #adafc0; font-size: 20rpx; }
.add-button { position: fixed; right: 45rpx; bottom: calc(env(safe-area-inset-bottom) + 42rpx); z-index: 5; display: flex; height: 89rpx; padding: 0 32rpx; border: 1rpx solid rgba(255,255,255,.6); border-radius: 47rpx; align-items: center; gap: 12rpx; color: white; background: linear-gradient(110deg, #7eabf0, #a681e5); box-shadow: 0 16rpx 33rpx rgba(104,99,189,.28); font-size: 25rpx; font-weight: 650; }
.add-button text:first-child { font-size: 39rpx; font-weight: 300; line-height: 1; }
</style>
