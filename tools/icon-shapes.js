/* شکل نشان‌ها برای tools/icon.js. مجموعه: Carbon (IBM)؛ شبکهٔ ۳۲، خط ۲.
   NAMES: نام در سایت → نام در مجموعه؛ نامی که این‌جا نیست همان نام را در مجموعه دارد */
const NAMES = Object.fromEntries((
  'airplane-tilt plane, arrow-bend-up-left reply, arrow-clockwise restart, arrow-counter-clockwise reset, arrow-square-out launch, ' +
  'arrow-u-up-left undo, arrow-u-up-right redo, arrows-clockwise renew, arrows-down-up arrows-vertical, arrows-left-right arrows-horizontal, ' +
  'arrows-merge direction-merge, bell notification, blueprint floorplan, briefcase portfolio, buildings building, calendar-blank calendar, ' +
  'car-simple car, caret-down chevron-down, caret-left chevron-left, caret-right chevron-right, caret-up chevron-up, caret-up-down chevron-sort, ' +
  'chart-bar chart-column, chart-pie-slice chart-pie, chat-circle chat, chats-circle forum, check checkmark, check-circle checkmark-outline, ' +
  'check-square checkbox-checked, circle radio-button, circle-dashed circle-dash, circle-half contrast, clipboard-check task-complete, ' +
  'clipboard-text report, clock time, clock-counter-clockwise recently-viewed, cloud-arrow-up cloud-upload, cloud-fog fog, ' +
  'cloud-lightning thunderstorm, cloud-rain rain, cloud-snow snow, cloud-sun partly-cloudy, columns column, corners-in minimize, corners-out maximize, ' +
  'database data-base, device-mobile mobile, dots-three overflow-menu-horizontal, download-simple download, eraser erase, eye view, ' +
  'eye-slash view-off, file document-blank, file-arrow-down document-download, file-image image-reference, file-pdf document-pdf, ' +
  'file-plus document-add, file-text document, file-video document-video, file-zip zip, funnel filter, gear settings, grid-nine app-switcher, ' +
  'hash hashtag, images image-copy, info information, layout dashboard, lightning flash, list-bullets list-bulleted, lock-key locked, ' +
  'magnifying-glass search, magnifying-glass-minus zoom-out, magnifying-glass-plus zoom-in, map-pin location, map-trifold map, minus subtract, ' +
  'notification notification-new, package cube, palette color-palette, paper-plane-tilt send, paperclip attachment, path fork, pencil-simple edit, ' +
  'percent percentage, plus add, plus-circle add-alt, presentation-chart presentation-file, pulse activity, push-pin pin, question help, rows row, ' +
  'scissors cut, share-network share, shield-check security, shopping-cart-simple shopping-cart, sidebar-simple side-panel-open, sign-in login, ' +
  'sign-out logout, smiley face-satisfied, speaker-high volume-up, squares-four grid, stack layers, sun light, swap arrows-horizontal, ' +
  'text-aa text-scale, thermometer-simple temperature, trash trash-can, tree-structure flow, upload-simple upload, user-focus user-profile, ' +
  'users user-multiple, users-three group, video-camera video, warning warning-alt, warning-circle warning, wrench tools, x close').split(', ').map(x => x.split(' ')));
/* طرح‌های خودمان، با همان خط و همان شبکه: ویژهٔ کارگاه، نوع فایل، و هرچه Carbon ندارد */
const OWN = {
  'arrow-elbow-down-left': '<path d="M26 6v12H6M12 12l-6 6 6 6"/>',
  'arrows-vertical': '<path d="M16 4v24M11 9l5-5 5 5M11 23l5 5 5-5"/>',
  'calendar-check': '<path d="M8 6H6a1 1 0 0 0-1 1v19a1 1 0 0 0 1 1h20a1 1 0 0 0 1-1V7a1 1 0 0 0-1-1h-2M10 3v6M22 3v6M12 6h8M11.5 17.500l3 3 6-6"/>',
  'calendar-dots': '<path d="M8 6H6a1 1 0 0 0-1 1v19a1 1 0 0 0 1 1h20a1 1 0 0 0 1-1V7a1 1 0 0 0-1-1h-2M10 3v6M22 3v6M12 6h8M10 14h2M15 14h2M20 14h2M10 20h2M15 20h2M20 20h2"/>',
  'calendar-x': '<path d="M8 6H6a1 1 0 0 0-1 1v19a1 1 0 0 0 1 1h20a1 1 0 0 0 1-1V7a1 1 0 0 0-1-1h-2M10 3v6M22 3v6M12 6h8M12.5 14.500l7 7M19.5 14.500l-7 7"/>',
  'camera': '<path d="M5 9h5l2-4h8l2 4h5a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V10a1 1 0 0 1 1-1z"/><circle cx="16" cy="17.5" r="5"/>',
  'cards': '<path d="M5 14h22v12a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1zM7 9.500h18M9.5 5h13"/>',
  'chart-gantt': '<path d="M5 4v23a1 1 0 0 0 1 1h22"/><path d="M10 7h8v4h-8zM14 14.500h9v4h-9zM19 23h8"/>',
  'chart-line-up': '<path d="M5 4v22a1 1 0 0 0 1 1h22M10 20.500l5-6 4 3.500L26 9M20.5 8.500H26V14"/>',
  'chat-circle-dots': '<path d="M17.7 28l4-7H26a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h9M10 13.500h2M15 13.500h2M20 13.500h2"/>',
  'checks': '<path d="M2.5 17l6 6L20 11.500M14 21.500l1.5 1.500L28 10.5"/>',
  'circles-three': '<circle cx="16" cy="9" r="4"/><circle cx="8" cy="22" r="4"/><circle cx="24" cy="22" r="4"/>',
  'clipboard-pen': '<path d="M21 6h3a1 1 0 0 1 1 1v5M11 6H8a1 1 0 0 0-1 1v20a1 1 0 0 0 1 1h5M11 4h10v5H11zM11 14h7M11 19h4M17 28v-4l8.5-8.5 4 4L21 28z"/>',
  'clipboard-search': '<path d="M21 6h3a1 1 0 0 1 1 1v6M11 6H8a1 1 0 0 0-1 1v20a1 1 0 0 0 1 1h5M11 4h10v5H11zM11 14h5"/><circle cx="20.5" cy="21.5" r="4.5"/><path d="M24 25l5 5"/>',
  'clock-user': '<circle cx="12" cy="9" r="5"/><path d="M4 28v-3a6 6 0 0 1 6-6h3"/><circle cx="22" cy="22" r="6.5"/><path d="M22 18.500V22l2.5 2"/>',
  'coins': '<circle cx="12" cy="12" r="8"/><path d="M22.2 12.500a8 8 0 1 1-9.7 9.700M12 8.500v7"/>',
  'compass-tool': '<circle cx="16" cy="8" r="3"/><path d="M16 5V2M14.7 10.800L7 28M17.3 10.800L25 28M7.5 19c2.4 2 5.3 3 8.5 3s6.1-1 8.5-3"/>',
  'core': '<ellipse cx="16" cy="7" rx="8" ry="3.5"/><path d="M8 7v18c0 1.930 3.580 3.5 8 3.500s8-1.570 8-3.500V7M12 15h2M18 17h2M13 20h2M18 23h2"/>',
  'crane-tower': '<path d="M8 29V5M13 29V10M5 29h11M8 5l5 5M3 10h26M8 5l17 5M8 16l5-6M8 22l5-6M8 28l5-6M25 10v6M22 16h6v5h-6z"/>',
  'door': '<path d="M8 28V5a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v23M4 28h24M19 15v3"/>',
  'door-open': '<path d="M8 28V5a1 1 0 0 1 1-1h8M24 28V8h-7M4 28h24M8 5.500L17 3v25M13.5 15v3"/>',
  'drop': '<path d="M16 4l6.5 9.500a8.2 8.2 0 1 1-13 0z"/>',
  'elevator': '<path d="M7 4h18a1 1 0 0 1 1 1v22a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zM16 4v24M9 14l2-3 2 3zM19 18l2 3 2-3z"/>',
  'envelope-simple': '<rect x="4" y="6" width="24" height="20" rx="1"/><path d="M4.5 7.500L16 17 27.5 7.5"/>',
  'excavator': '<path d="M6 23h13a3 3 0 0 1 0 6H6a3 3 0 0 1 0-6zM6 23V14a1 1 0 0 1 1-1h6l3 6v4M6 18h9M14.5 16L20 5l7 7v5M23 17h6c0 3-2 5-5 5z"/>',
  'exclamation-mark': '<path d="M16 5v14M16 24v3"/>',
  'file-check': '<path d="M25 11v15a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h9l8 8M17 3v8h8"/><path d="M11.5 19l3 3 6-6"/>',
  'file-dashed': '<path d="M17 3H12M8 3a1 1 0 0 0-1 1v4M7 12v5M7 21v5a1 1 0 0 0 1 1h2M14 27h4M22 27h2a1 1 0 0 0 1-1v-3M25 19v-8l-8-8v8h8"/>',
  'file-doc': '<path d="M7 15V4a1 1 0 0 1 1-1h9l8 8v4M17 3v8h8"/><path d="M3 20v8h2a3 3 0 0 0 3-3v-2a3 3 0 0 0-3-3zM12.5 20h5v8h-5zM28.5 20H23v8h5.5"/>',
  'file-ppt': '<path d="M7 15V4a1 1 0 0 1 1-1h9l8 8v4M17 3v8h8"/><path d="M4 29v-9h3a2.5 2.5 0 0 1 0 5H4M13.5 29v-9h3a2.5 2.5 0 0 1 0 5h-3M22 20h7M25.5 20v9"/>',
  'file-signature': '<path d="M15 27H8a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h9l8 8v2M17 3v8h8M11 16h7M11 21h4M18 28v-3.500l7.5-7.5 3.5 3.5-7.5 7.500z"/>',
  'file-x': '<path d="M25 11v15a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h9l8 8M17 3v8h8"/><path d="M12.5 16l7 7M19.5 16l-7 7"/>',
  'file-xls': '<path d="M7 15V4a1 1 0 0 1 1-1h9l8 8v4M17 3v8h8"/><path d="M3 19.500l5.5 9M8.5 19.500l-5.5 9M13 19.500V28h5M28 20h-5v4h5v4h-5.5"/>',
  'flag-checkered': '<path d="M6 30V4h20v13H6M12.7 4v13M19.3 4v13M6 10.500h20"/>',
  'floors': '<path d="M3 28h26M5.5 28V6a1 1 0 0 1 1-1h11a1 1 0 0 1 1 1v22M5.5 12.500h13M5.5 20h13M25 23V8M21.5 11.500L25 8l3.5 3.5"/>',
  'folder': '<path d="M5 27h22a1 1 0 0 0 1-1V10a1 1 0 0 0-1-1H16l-3.5-4H5a1 1 0 0 0-1 1v20a1 1 0 0 0 1 1z"/>',
  'folder-user': '<path d="M5 27h22a1 1 0 0 0 1-1V10a1 1 0 0 0-1-1H16l-3.5-4H5a1 1 0 0 0-1 1v20a1 1 0 0 0 1 1z"/><circle cx="16" cy="15.5" r="2.5"/><path d="M11 23.500V23a2.5 2.5 0 0 1 2.5-2.500h5A2.5 2.5 0 0 1 21 23v.5"/>',
  'funnel-simple': '<path d="M5 9h22M9 16h14M13 23h6"/>',
  'gauge': '<path d="M8 25.500a12 12 0 1 1 16 0M17.5 15l4.5-4.5"/><circle cx="16" cy="16.5" r="2"/>',
  'gavel': '<path d="M17 4l9 9M8 13l9 9M19 6L10 15M24 11l-9 9M18 17l9.5 9.500M4 28h12"/>',
  'globe': '<circle cx="16" cy="16" r="12"/><ellipse cx="16" cy="16" rx="5" ry="12"/><path d="M4 16h24"/>',
  'hand': '<path d="M10 17V8a2 2 0 0 1 4 0v7M14 14V5.500a2 2 0 0 1 4 0V14M18 14V7a2 2 0 0 1 4 0v8M22 12a2 2 0 0 1 4 0v8a8 8 0 0 1-8 8h-1a9 9 0 0 1-7-3.500L5 17.500a2 2 0 0 1 3-2.500l2 2"/>',
  'hard-hat': '<path d="M3.5 25.5V22h25v3.5zM5.5 22v-2a10.5 10.5 0 0 1 7-9.900M19.5 10.100a10.5 10.5 0 0 1 7 9.900v2M12.5 16.500v-10h7v10"/>',
  'highlighter': '<path d="M20 4l8 8-11 11H9v-8zM13 11l8 8M4 28h24"/>',
  'house': '<path d="M4 15.500L16 5l12 10.500M7 13v13a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1V13M13 27v-8h6v8"/>',
  'house-line': '<path d="M4 15.500L16 5l12 10.500M7 13v13a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1V13M13 27v-8h6v8"/>',
  'identification-card': '<rect x="4" y="5" width="24" height="22" rx="1"/><circle cx="11.5" cy="13" r="2.5"/><path d="M7.5 21.500a4 4 0 0 1 8 0M19.5 13H24M19.5 18H24"/>',
  'kanban': '<path d="M5 5h6v20H5zM13 5h6v12h-6zM21 5h6v16h-6z"/>',
  'key': '<circle cx="11" cy="21" r="6"/><path d="M15.3 16.700L27 5M22 10l4 4M18.5 13.500l3 3"/>',
  'line-segment': '<path d="M9.5 22.500l13-13M4 22h6v6H4zM22 4h6v6h-6z"/>',
  'list': '<path d="M5 8h22M5 16h22M5 24h22"/>',
  'list-checks': '<path d="M4.5 7.500l2.5 2.5 4.5-5M4.5 16l2.5 2.5 4.5-5M4.5 24.500l2.5 2.5 4.5-5M15.5 8H28M15.5 16.500H28M15.5 25H28"/>',
  'medal': '<circle cx="16" cy="12" r="8"/><path d="M11 18.500V28.500l5-3 5 3V18.500M13 12l2 2 4-4"/>',
  'megaphone': '<path d="M5 12.500v7a1 1 0 0 0 1 1h5l13 6V5.500l-13 6H6a1 1 0 0 0-1 1zM11 11.500v9M8 20.500V27h5v-5.500M28 13.500v5"/>',
  'money': '<rect x="4" y="7" width="24" height="13" rx="1"/><circle cx="16" cy="13.5" r="3"/><path d="M6 23.500h20M8 27h16"/>',
  'newspaper': '<path d="M23 5H5a1 1 0 0 0-1 1v20a1 1 0 0 0 1 1h20.500a2.5 2.5 0 0 0 2.5-2.500V12h-5M23 5v19.500a2.5 2.5 0 0 0 2.5 2.500M9 10h9v5H9zM9 19.500h9M9 23h9"/>',
  'package-check': '<path d="M27 14V9.500L16 3.5 5 9.500v13l10 5.500M5 9.500l11 6 11-6M16 15.500V22M19 24.500l3 3 7-7"/>',
  'pipe': '<path d="M4 9h8a5 5 0 0 1 5 5v5a1 1 0 0 0 1 1h10M4 18h3a1 1 0 0 1 1 1v3a7 7 0 0 0 7 7h13M4 6v15M28 17v15"/>',
  'prohibit': '<circle cx="16" cy="16" r="12"/><path d="M7.5 7.500l17 17"/>',
  'rectangle': '<rect x="4" y="7" width="24" height="18" rx="1"/>',
  'ruler': '<path d="M21.5 4L28 10.5 10.5 28 4 21.500zM17 8.500l2.5 2.500M13 12.500l3.5 3.500M9 16.500l2.5 2.5"/>',
  'seal-check': '<circle cx="16" cy="12" r="8"/><path d="M11 18.500V28.500l5-3 5 3V18.500M13 12l2 2 4-4"/>',
  'shovel': '<path d="M20 4l8 8M24 8L13 19M9 15l8 8-4 5H5a1 1 0 0 1-1-1v-8z"/>',
  'sliders-horizontal': '<path d="M4 8h13M23 8h5M4 16h3M13 16h15M4 24h13M23 24h5"/><circle cx="20" cy="8" r="3"/><circle cx="10" cy="16" r="3"/><circle cx="20" cy="24" r="3"/>',
  'sparkle': '<path d="M16 4l3 9 9 3-9 3-3 9-3-9-9-3 9-3z"/>',
  'stairs': '<path d="M4 27h6v-6h6v-6h6V9h6"/>',
  'text-t': '<path d="M6 9V6h20v3M16 6v20M12 26h8"/>',
  'toggle-right': '<rect x="3" y="9" width="26" height="14" rx="7"/><circle cx="22" cy="16" r="3"/>',
  'tray': '<path d="M5 6a1 1 0 0 1 1-1h20a1 1 0 0 1 1 1v20a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1zM5 18h6c0 2.5 2 4.5 5 4.500s5-2 5-4.500h6"/>',
  'truck': '<path d="M7 24H4a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h13a1 1 0 0 1 1 1v17M13 24h8M27 24h1a1 1 0 0 0 1-1v-6l-4-6h-7M18 17h11"/><circle cx="10" cy="24" r="3"/><circle cx="24" cy="24" r="3"/>',
  'user-check': '<circle cx="12" cy="9" r="5"/><path d="M4 28v-4a5 5 0 0 1 5-5h6M17.5 23.500l3.5 3.5 7-7.5"/>',
  'user-plus': '<circle cx="13" cy="9" r="5"/><path d="M4 29v-4a6 6 0 0 1 6-6h6a6 6 0 0 1 6 6v4M26 9v8M22 13h8"/>',
  'vest': '<path d="M11 4L6 6.500V12l2 3v13h16V15l2-3V6.500L21 4M11 4l5 9 5-9M16 13v15M8 19h16M8 23.500h16"/>',
  'wall': '<rect x="4" y="5" width="24" height="22" rx="1"/><path d="M4 12.300h24M4 19.700h24M12 5v7.300M20 5v7.300M16 12.300v7.400M12 19.700V27M20 19.700V27"/>',
  'warehouse': '<path d="M4 28V12L16 5l12 7v16M9 28V16h14v12M9 20h14M9 24h14"/>'
};
/* نشان شرکت‌ها و نقطه: همان که در icons.html هست می‌ماند */
const KEEP = ['brand', 'dot', 'telegram-logo', 'whatsapp-logo'];
module.exports = {NAMES, OWN, KEEP};
