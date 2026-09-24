<script>
export default {}
</script>

<style>
page {
  background: #f6f7ff;
  color: #383c55;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
}

view, text, input, textarea, button {
  box-sizing: border-box;
}

.page-shell {
  min-height: 100vh;
  padding: calc(var(--status-bar-height, 0px) + 36rpx) 34rpx calc(env(safe-area-inset-bottom) + 54rpx);
  background: radial-gradient(circle at 95% 4%, rgba(206, 197, 255, .7), transparent 39%),
    radial-gradient(circle at 0% 43%, rgba(196, 224, 255, .65), transparent 42%),
    linear-gradient(160deg, #eef5ff 0%, #f8f5ff 65%, #fff7fb 100%);
}

.tap-effect {
  transition: transform .2s ease, opacity .2s ease, box-shadow .2s ease, background-color .2s ease;
}

.tap-effect:active, .tap-effect--pressed {
  transform: scale(.965);
  opacity: .82;
}

.rise-in {
  animation: rise-in .48s ease both;
}

@keyframes rise-in {
  from { opacity: 0; transform: translateY(18rpx); }
  to { opacity: 1; transform: translateY(0); }
}

.panel {
  border: 1rpx solid rgba(255, 255, 255, .9);
  border-radius: 30rpx;
  background: rgba(255, 255, 255, .78);
  box-shadow: 0 15rpx 45rpx rgba(95, 102, 159, .11);
}

button::after { border: 0; }
</style>
