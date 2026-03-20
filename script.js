let nav = document.getElementById("nav")
let btns = nav.getElementsByTagName("button")
let grid = document.getElementById("grid")
let title = document.getElementById("cat-title")
let scan = document.querySelector(".scanning-anim")
let sBox = document.getElementById("search-box")
let fBox = document.getElementById("filter-box")
let modOver = document.getElementById("modal-overlay")
let modBody = document.getElementById("modal-body")
let modClose = document.getElementById("modal-close")

let curData = []
let curCat = ""
let tiers = {}

async function init() {
    try {
        let r = await fetch("https://valorant-api.com/v1/contenttiers")
        let d = await r.json()
        for (let i = 0; i < d.data.length; i++) {
            tiers[d.data[i].uuid] = d.data[i]
        }
    } catch(e) {}
    f("agents")
}

async function f(c) {
    curCat = c
    grid.innerHTML = ""
    scan.style.display = "block"
    let u = "https://valorant-api.com/v1/" + c
    
    try {
        let r = await fetch(u)
        let d = await r.json()
        curData = d.data
        
        let fs = ["ALL"]
        for (let i = 0; i < curData.length; i++) {
            let item = curData[i]
            if (c === "agents" && item.isPlayableCharacter && item.role) {
                let rn = item.role.displayName.toUpperCase()
                let ok = false
                for (let j = 0; j < fs.length; j++) {
                    if (fs[j] === rn) ok = true
                }
                if (!ok) fs[fs.length] = rn
            }
            if (c === "weapons" && item.shopData) {
                let wn = item.shopData.categoryText.toUpperCase()
                let ok = false
                for (let j = 0; j < fs.length; j++) {
                    if (fs[j] === wn) ok = true
                }
                if (!ok) fs[fs.length] = wn
            }
        }
        
        let fh = ""
        for (let i = 0; i < fs.length; i++) {
            fh += "<option value='" + fs[i] + "'>" + fs[i] + "</option>"
        }
        fBox.innerHTML = fh
        fBox.value = "ALL"
        
        if (fs.length > 1) {
            fBox.style.display = "inline-block"
        } else {
            fBox.style.display = "none"
        }
        
        sBox.value = ""
        render()
        scan.style.display = "none"
        
    } catch (e) {
        grid.innerHTML = "<p>ERR: CONNECTION FAILED</p>"
    }
}

function render() {
    let q = sBox.value.toLowerCase()
    let fv = fBox.value
    let h = ""
    
    for (let i = 0; i < curData.length; i++) {
        let item = curData[i]
        
        if (curCat === "agents") {
            if (!item.isPlayableCharacter) continue
            if (fv !== "ALL") {
                if (!item.role || item.role.displayName.toUpperCase() !== fv) continue
            }
        }
        if (curCat === "weapons") {
            if (fv !== "ALL") {
                if (!item.shopData || item.shopData.categoryText.toUpperCase() !== fv) continue
            }
        }
        
        let n = item.displayName || item.name || "UNNAMED"
        if (q !== "") {
            if (n.toLowerCase().indexOf(q) === -1) {
                continue
            }
        }
        
        let desc = item.description || ""
        let img = item.displayIcon || item.fullPortrait || item.killStreamIcon || ""
        
        if (curCat === "playercards") {
            img = item.largeArt || item.displayIcon
        } else if (curCat === "maps") {
            img = item.splash || item.displayIcon
            desc = item.narrativeDescription || item.coordinates || ""
        }
        
        if (!img) {
            continue
        }
        
        let roles = ""
        if (item.role && item.role.displayName) {
            roles += "<span>ROLE: " + item.role.displayName.toUpperCase() + "</span>"
        }
        if (item.weaponStats && item.weaponStats.fireRate) {
            roles += "<span>FR: " + item.weaponStats.fireRate + "</span>"
        }
        if (item.shopData && item.shopData.categoryText) {
            roles += "<span>TYPE: " + item.shopData.categoryText.toUpperCase() + "</span>"
        }
        
        let wordsList = ["RIOT GAMES", "WATCH THIS", "SECURED", "ONLINE", "SYS.0X", "PROTOCOL"]
        let w1 = wordsList[Math.floor(Math.random() * wordsList.length)]
        let w2 = wordsList[Math.floor(Math.random() * wordsList.length)]
        let edgePos = [
            {t:"8%", l:"8%"}, {t:"12%", l:"85%"}, {t:"50%", l:"5%"}, {t:"30%", l:"85%"}, {t:"80%", l:"80%"}
        ]
        let dec = ""
        let numSq = Math.floor(Math.random() * 3) + 2
        for (let s=0; s<numSq; s++) {
            if (edgePos.length === 0) break;
            let p = edgePos.splice(Math.floor(Math.random() * edgePos.length), 1)[0]
            let size = Math.floor(Math.random() * 6) + 4
            dec += "<div class='sq' style='top:" + p.t + "; left:" + p.l + "; width:" + size + "px; height:" + size + "px;'></div>"
        }

        let html = "<div class='card' data-idx='" + i + "'>" +
            "<div class='card-decor'>" +
                dec +
                "<div class='txt txt-1'>" + w1 + "</div><div class='txt txt-2'>" + w2 + "</div>" +
                "<div class='dots' style='top:8%; right:8%;'>::</div><div class='dots' style='top:40%; left:5%; transform:rotate(90deg);'>::</div>" +
            "</div>" +
            "<img class='card-img' src='" + img + "' alt='img' loading='lazy'>" +
            "<h3 class='card-title'>" + n + "</h3>" +
            "<div class='card-hud'>" +
                roles +
            "</div>" +
            "<p class='card-desc'>" + desc + "</p>" +
            "<div class='progress-bar'><div class='progress-fill' style='width:" + (Math.random() * 60 + 20) + "%'></div></div>" +
        "</div>"
        
        h += html
    }
    
    grid.innerHTML = h
}

sBox.addEventListener("input", render)
fBox.addEventListener("change", render)

for (let i = 0; i < btns.length; i++) {
    btns[i].addEventListener("click", function(e) {
        let t = e.target
        if (t.tagName !== "BUTTON") return
        for (let j = 0; j < btns.length; j++) {
            btns[j].classList.remove("active")
        }
        t.classList.add("active")
        
        let c = t.getAttribute("data-cat")
        title.innerText = t.innerText
        f(c)
    })
}

grid.addEventListener("click", function(e) {
    let el = e.target.closest(".card")
    if (!el) return
    let idx = el.getAttribute("data-idx")
    let item = curData[idx]
    
    let n = item.displayName || item.name || "UNNAMED"
    let img = item.displayIcon || item.fullPortrait || item.killStreamIcon || ""
    if (curCat === "playercards") img = item.largeArt || item.displayIcon
    else if (curCat === "maps") img = item.splash || item.displayIcon
    
    let h = "<div class='detail-grid'>"
    h += "<div><img src='" + img + "' style='width:100%; object-fit:contain; filter:drop-shadow(0 10px 15px rgba(0,0,0,0.5));' loading='lazy'></div>"
    h += "<div><h2 style='color:var(--neon-pink); font-family:var(--font-head); font-size:2.8rem; margin-bottom:15px; line-height: 1;'>" + n.toUpperCase() + "</h2>"
    
    if (item.description) {
        h += "<p style='color:var(--text-dim); margin-bottom:15px; line-height: 1.5; font-size: 0.95rem;'>" + item.description + "</p>"
    }
    
    if (curCat === "agents") {
        if (item.role) {
            h += "<p style='margin-bottom: 5px;'><strong style='color:var(--neon-pink); font-size: 1.1rem;'>ROLE: </strong> <span style='color:var(--pure-white); font-size: 1.1rem;'>" + item.role.displayName + "</span></p>"
            h += "<p style='color:var(--text-dim); font-size:0.85rem; margin-bottom: 15px;'>" + item.role.description + "</p>"
        }
        if (item.abilities) {
            h += "<hr style='border: none; border-top: 1px solid rgba(255,255,255,0.1); margin-bottom: 20px;'>"
            h += "<h3 style='color:var(--pure-white); margin-bottom:15px; font-family:var(--font-head); font-size: 1.2rem;'>ABILITIES</h3>"
            for (let j = 0; j < item.abilities.length; j++) {
                let ab = item.abilities[j]
                if (!ab.displayIcon) continue
                h += "<div style='display:flex; gap:15px; margin-bottom:20px; align-items:flex-start;'>"
                h += "<img src='" + ab.displayIcon + "' style='width:40px;height:40px; filter:drop-shadow(0 2px 4px rgba(0,0,0,0.8));' loading='lazy'>"
                h += "<div><strong style='color:var(--pure-white); display:block; margin-bottom:4px; font-size: 1rem;'>" + ab.displayName.toUpperCase() + "</strong><p style='font-size:0.85rem; color:var(--text-dim); line-height:1.4;'>" + ab.description + "</p></div>"
                h += "</div>"
            }
        }
    } else if (curCat === "weapons") {
        if (item.shopData) {
            h += "<hr style='border: none; border-top: 1px solid rgba(255,255,255,0.1); margin-bottom: 20px; margin-top:20px;'>"
            h += "<div class='detail-section' style='border:none; margin:0; padding:0;'><h3 style='color:var(--pure-white); margin-bottom:10px; font-family:var(--font-head);'>SHOP DATA</h3>"
            h += "<p style='color:var(--text-dim); margin-bottom:5px;'><strong style='color:var(--neon-pink);'>COST:</strong> <span style='color:var(--pure-white);'>" + item.shopData.cost + " CREDITS</span></p>"
            h += "<p style='color:var(--text-dim);'><strong style='color:var(--neon-pink);'>CATEGORY:</strong> <span style='color:var(--pure-white);'>" + item.shopData.categoryText + "</span></p>"
            h += "</div>"
        }
        if (item.weaponStats) {
            h += "<hr style='border: none; border-top: 1px solid rgba(255,255,255,0.1); margin-bottom: 20px; margin-top:20px;'>"
            h += "<div class='detail-section' style='border:none; margin:0; padding:0;'><h3 style='color:var(--pure-white); margin-bottom:10px; font-family:var(--font-head);'>STATS</h3>"
            h += "<p style='color:var(--text-dim); margin-bottom:5px;'><strong style='color:var(--neon-pink);'>FIRE RATE:</strong> <span style='color:var(--pure-white);'>" + item.weaponStats.fireRate + " rds/sec</span></p>"
            h += "<p style='color:var(--text-dim); margin-bottom:5px;'><strong style='color:var(--neon-pink);'>MAGAZINE:</strong> <span style='color:var(--pure-white);'>" + item.weaponStats.magazineSize + "</span></p>"
            h += "<p style='color:var(--text-dim); margin-bottom:5px;'><strong style='color:var(--neon-pink);'>EQUIP TIME:</strong> <span style='color:var(--pure-white);'>" + item.weaponStats.equipTimeSeconds + "s</span></p>"
            h += "<p style='color:var(--text-dim);'><strong style='color:var(--neon-pink);'>RELOAD TIME:</strong> <span style='color:var(--pure-white);'>" + item.weaponStats.reloadTimeSeconds + "s</span></p>"
            h += "</div>"
        }
    } else if (curCat === "weapons/skins") {
        let tInfo = tiers[item.contentTierUuid]
        if (tInfo) {
            h += "<hr style='border: none; border-top: 1px solid rgba(255,255,255,0.1); margin-bottom: 20px; margin-top:20px;'>"
            h += "<div class='detail-section' style='border:none; margin:0; padding:0;'><h3 style='color:var(--pure-white); margin-bottom:10px; font-family:var(--font-head);'>SKIN TIER</h3>"
            h += "<div style='display:flex; align-items:center; gap:10px;'>"
            if (tInfo.displayIcon) h += "<img src='" + tInfo.displayIcon + "' style='width:30px;' loading='lazy'>"
            h += "<strong style='color:#" + (tInfo.highlightColor.substring(0,6)) + "; font-size:1.2rem;'>" + tInfo.devName.toUpperCase() + " TIER</strong>"
            h += "</div></div>"
        }
        if (item.levels && item.levels.length > 1) {
            h += "<hr style='border: none; border-top: 1px solid rgba(255,255,255,0.1); margin-bottom: 20px; margin-top:20px;'>"
            h += "<div class='detail-section' style='border:none; margin:0; padding:0;'><h3 style='color:var(--pure-white); margin-bottom:10px; font-family:var(--font-head);'>UPGRADES</h3>"
            h += "<p style='color:var(--text-dim); margin-bottom:5px;'><strong style='color:var(--neon-pink);'>MAX LEVEL:</strong> <span style='color:var(--pure-white);'>" + item.levels.length + " (VFX / Animation Options)</span></p>"
            if (item.chromas && item.chromas.length > 1) {
                h += "<p style='color:var(--text-dim);'><strong style='color:var(--neon-pink);'>VARIANTS:</strong> <span style='color:var(--pure-white);'>" + item.chromas.length + " Colors Available</span></p>"
            }
            h += "</div>"
        }
    }
    
    h += "</div></div>"
    modBody.innerHTML = h
    modOver.classList.add("active")
})

modClose.addEventListener("click", function() {
    modOver.classList.remove("active")
})

let auCtx;
function playSfx(type) {
    if (!auCtx) {
        let AudioContext = window.AudioContext || window.webkitAudioContext;
        if (!AudioContext) return;
        auCtx = new AudioContext();
    }
    if (auCtx.state === 'suspended') auCtx.resume();
    let osc = auCtx.createOscillator();
    let gain = auCtx.createGain();
    osc.connect(gain);
    gain.connect(auCtx.destination);
    
    let now = auCtx.currentTime;
    if (type === 'hover') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(800, now);
        osc.frequency.exponentialRampToValueAtTime(1200, now + 0.05);
        gain.gain.setValueAtTime(0.02, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
        osc.start(now);
        osc.stop(now + 0.05);
    } else if (type === 'click') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(400, now);
        osc.frequency.exponentialRampToValueAtTime(100, now + 0.1);
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
        osc.start(now);
        osc.stop(now + 0.1);
    }
}

document.addEventListener('mouseover', function(e) {
    let t = e.target.closest('.card, button, #search-box, #filter-box, .modal-close');
    if (!t) return;
    let r = e.relatedTarget;
    if (r && t.contains(r)) return;
    playSfx('hover');
});

document.addEventListener('mousedown', function(e) {
    let t = e.target.closest('.card, button, #search-box, #filter-box, .modal-close');
    if (!t) return;
    playSfx('click');
});

init()
