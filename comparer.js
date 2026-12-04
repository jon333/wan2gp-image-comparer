;(() => {
    if (window.wanImageComparerLoaded) return;
    window.wanImageComparerLoaded = true;
    const layout = document.createElement('style');
    layout.textContent = `
        #gallery .preview:has(> .wan-comparer-bar) > .media-button {
            flex: 1 1 0;
            min-height: 0;
        }
        #gallery .preview:has(> .wan-comparer-bar) > .thumbnails {
            position: relative;
            flex: 0 0 auto;
            order: 2;
        }
    `;
    document.head.append(layout);
    const refs = '.amg-remove-selected .amg-image-gallery';
    const detailed = 'img[data-testid="detailed-image"]';
    const owned = '[data-image-comparer]';
    let mode = 'Slide', frame = 0, view;

    function element(tag, css) {
        const el = document.createElement(tag);
        el.dataset.imageComparer = '';
        el.style.cssText = css;
        return el;
    }
    function schedule() {
        if (!frame) frame = requestAnimationFrame(update);
    }
    function clear() {
        if (!view) return;
        view.events.abort();
        view.resize.disconnect();
        view.layer.remove();
        view.bar.remove();
        view = null;
    }
    function original(src) {
        const url = new URL(src, document.baseURI);
        url.searchParams.delete('__wangp_gallery_preview');
        return url.href;
    }
    function dimensions(img) {
        return img.complete && img.naturalWidth ? img.naturalWidth + '×' + img.naturalHeight : '';
    }
    function paint(v) {
        const p = v.pointer;
        const box = v.hasImageArea && p && mode === 'Slide' ? v.layer.getBoundingClientRect() : null;
        const hover = box && p.x >= box.left && p.x < box.right && p.y >= box.top && p.y < box.bottom;
        const split = mode === 'Slide' && hover;
        v.layer.hidden = !v.hasImageArea;
        if (v.layer.hidden) return;
        const cut = split ? p.x - box.left : 0;
        const surface = v.surface, ctx = surface.getContext('2d');
        const boundary = split ? Math.round(cut * surface.width / box.width) : 0;
        ctx.fillStyle = '#10151e';
        ctx.fillRect(0, 0, surface.width, surface.height);
        function draw(img) {
            const g = v.geometry;
            const fit = Math.min(g.width / img.naturalWidth, g.height / img.naturalHeight);
            const w = img.naturalWidth * fit, h = img.naturalHeight * fit;
            ctx.drawImage(img, g.x + (g.width-w)/2, g.y + (g.height-h)/2, w, h);
        }
        ctx.save();
        ctx.scale(surface.width/v.geometry.visibleWidth, surface.height/v.geometry.visibleHeight);
        draw(mode === 'B' ? v.before : v.edited);
        ctx.restore();
        if (split) {
            ctx.save();
            ctx.beginPath();
            ctx.rect(boundary, 0, surface.width-boundary, surface.height);
            ctx.clip();
            ctx.fillRect(0, 0, surface.width, surface.height);
            ctx.scale(surface.width/v.geometry.visibleWidth, surface.height/v.geometry.visibleHeight);
            draw(v.before);
            ctx.restore();
        }
        v.line.hidden = !split;
        v.line.style.left = cut + 'px';
    }
    function create(image, viewport, host) {
        const bar = element('div', 'position:relative;order:1;flex:0 0 auto;align-self:center;max-width:100%;box-sizing:border-box;display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:4px;padding:3px 5px;border-radius:5px;background:#19212def;color:#edf0f2;font:13px system-ui');
        const size = element('span', 'margin:0 5px;font-variant-numeric:tabular-nums');
        bar.className = 'wan-comparer-bar';
        bar.append(size);
        const layer = element('div', 'position:absolute;overflow:hidden;pointer-events:none;z-index:10;background:#10151e');
        const before = element('img', 'position:absolute;max-width:none;max-height:none;object-fit:contain;pointer-events:none');
        const edited = before.cloneNode(false);
        const surface = element('canvas', 'display:block;width:100%;height:100%');
        const line = element('div', 'position:absolute;top:0;bottom:0;width:2px;background:#29beb4');
        layer.hidden = true;
        layer.append(surface,line);
        host.append(layer,bar);
        const events = new AbortController();
        const resize = new ResizeObserver(schedule);
        const v = {image, viewport, host, bar, size, layer, before, line, resize, events, edited, surface, hasImageArea:false, pointer:null};
        for (const label of ['Slide','A','B']) {
            const button = element('button', 'border:0;border-radius:4px;padding:3px 7px;color:white;cursor:pointer');
            button.type = 'button';
            button.textContent = label;
            button.title = {Slide:'Hover to compare', A:'Edited image', B:'Original image'}[label];
            button.onclick = e => { e.stopPropagation(); mode = label; schedule(); };
            bar.append(button);
        }
        viewport.addEventListener('pointermove', e => {
            v.pointer = {x:e.clientX, y:e.clientY};
            paint(v);
        }, {signal:events.signal});
        viewport.addEventListener('pointerleave', () => { v.pointer = null; paint(v); }, {signal:events.signal});
        before.onload = before.onerror = edited.onload = edited.onerror = schedule;
        resize.observe(viewport);
        return v;
    }
    function update() {
        frame = 0;
        const image = document.querySelector('#gallery ' + detailed);
        const viewport = image?.closest('.media-button');
        const host = viewport?.closest('.preview');
        const gallery = [...document.querySelectorAll(refs)].find(el => el.getClientRects().length);
        const input = gallery?.querySelector('.thumbnail-small img, .thumbnail-lg img') || gallery?.querySelector(detailed);
        if (!host || !image.src || !input?.src) { clear(); return; }
        if (view?.image !== image || view.host !== host) {
            clear();
            view = create(image, viewport, host);
        }
        const {before, layer, edited, bar, size} = view;
        const source = original(input.src);
        if (before.src !== source) before.src = source;
        const output = original(image.src);
        if (edited.src !== output) edited.src = output;
        const a = dimensions(edited), b = dimensions(before);
        const label = mode === 'A' ? a : mode === 'B' ? b : [a && 'A ' + a, b && 'B ' + b].filter(Boolean).join('   ·   ');
        if (size.textContent !== label) size.textContent = label;
        for (const button of bar.querySelectorAll('button')) {
            const selected = mode === button.textContent;
            button.setAttribute('aria-pressed', String(selected));
            button.style.backgroundColor = selected ? '#186c70' : '#313d4d';
        }
        view.hasImageArea = false;
        layer.hidden = true;
        if (!a || !b || !image.naturalWidth) return;
        const rect = image.getBoundingClientRect(), vp = viewport.getBoundingClientRect(), parent = host.getBoundingClientRect();
        const fit = Math.min(rect.width / edited.naturalWidth, rect.height / edited.naturalHeight);
        const width = edited.naturalWidth * fit, height = edited.naturalHeight * fit;
        const x = rect.left + (rect.width - width) / 2, y = rect.top + (rect.height - height) / 2;
        const left = Math.max(x, vp.left), top = Math.max(y, vp.top);
        const w = Math.min(x + width, vp.right) - left, h = Math.min(y + height, vp.bottom) - top;
        if (w <= 0 || h <= 0) return;
        Object.assign(layer.style, {left:left-parent.left-host.clientLeft+'px', top:top-parent.top-host.clientTop+'px', width:w+'px', height:h+'px'});
        view.geometry = {x:rect.left-left, y:rect.top-top, width:rect.width, height:rect.height, visibleWidth:w, visibleHeight:h};
        const pixelRatio = window.devicePixelRatio || 1;
        const pxWidth = Math.max(1, Math.round(w*pixelRatio)), pxHeight = Math.max(1, Math.round(h*pixelRatio));
        if (view.surface.width !== pxWidth) view.surface.width = pxWidth;
        if (view.surface.height !== pxHeight) view.surface.height = pxHeight;
        view.hasImageArea = true;
        layer.hidden = false;
        paint(view);
    }
    const relevant = '#gallery, .amg-remove-selected';
    new MutationObserver(records => {
        if (records.some(r => !r.target.closest?.(owned) && (
            r.target.closest?.(relevant) || (r.type === 'childList' && [...r.addedNodes, ...r.removedNodes].some(n => n.matches?.(relevant) || n.querySelector?.(relevant))) ||
            (r.type === 'attributes' && r.target.contains(document.querySelector(refs)))))) schedule();
    }).observe(document.body, {subtree:true, childList:true, attributes:true, attributeFilter:['src','style','class','hidden']});
    document.addEventListener('load', e => { if (e.target.matches?.('#gallery ' + detailed)) schedule(); }, true);
    document.addEventListener('fullscreenchange', schedule);
    schedule();
})();



