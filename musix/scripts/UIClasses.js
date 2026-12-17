let playBack


class QueueObj{
    constructor(songArr, parent, currentSong = 1, elmClass = 'queueHolder'){
        this.songArr = songArr
        this.parent = parent
        this.currentSong = currentSong
        this.songClasses = []
        this.elmClass = elmClass
        let newDiv = document.createElement('div')
        newDiv.classList.add(this.elmClass)

        for(let i=0; i< this.songArr.length; i++){
            let image = URL.createObjectURL(songArr[i].image)
            let song = new SongItem(this.songArr[i].title, this.songArr[i].artist, image, this.songArr[i].uuid, this.songArr[i].audio, this.songArr[i].songLen, this.songArr[i].additionClass, this.songArr[i].image)
            let html = song.createHTML(i+1)
            newDiv.insertAdjacentHTML("beforeend", html)
            this.songClasses.push(song)
        }
        this.parent.appendChild(newDiv)
        this.songListner()
    }
    shiftCurrentSong(amount){
        let newSongCount = this.currentSong + amount
        if((newSongCount>0) && (newSongCount<this.songArr.length+1)){
            this.songClasses[this.currentSong-1].notHighlight()

            this.currentSong = newSongCount
        }else if(!(newSongCount<this.songArr.length+1)){
            playBack.playlistEnd()
        }
    }
    getCurrentSong(){
        let songClass = this.songClasses[this.currentSong-1]
        this.songClasses[this.currentSong-1].highlight()
        return songClass.returnSongData()
    }
    reset(newSongArr){
        this.songArr = newSongArr
        this.currentSong = 1
        this.songClasses = []
        let newDiv = this.parent.querySelector(`.${this.elmClass}`)
        newDiv.innerHTML = ''
        for(let i=0; i< this.songArr.length; i++){
            let image = URL.createObjectURL(this.songArr[i].image)
            let song = new SongItem(this.songArr[i].title, this.songArr[i].artist, image, this.songArr[i].uuid, this.songArr[i].audio, this.songArr[i].songLen, this.songArr[i].additionClass, this.songArr[i].image)
            let html = song.createHTML(i+1)
            newDiv.insertAdjacentHTML("beforeend", html)
            this.songClasses.push(song)
        }
        
    }
    songListner(){
        this.parent.addEventListener('click', (e)=>{
            console.log('clickDetected')
            let elm = e.target.closest(".song")
            console.log(elm)
            if(elm){
                console.log('Elm')
                let uuid = elm.id
                for(let i=0; i<this.songArr.length; i++){
                    if(this.songArr[i].uuid == uuid){
                        this.songClasses[this.currentSong-1].notHighlight()
                        console.log('match')
                        this.currentSong = i+1
                        playBack.setSong()
                    }
                }
            }
        })
    }
}


class SongItem{
    constructor(title, artist, image, uuid, audio, songLen, additionClass = '', blob){
        this.title = title
        this.artist = artist
        this.image = image
        this.uuid = uuid
        this.audio = audio
        this.songLen = songLen
        this.additionClass = additionClass
        this.blob = blob
    }
    createHTML(songNum){
    let html=`
        <div class="song ${this.additionClass}" id="${this.uuid}">
                    <div class="songNum">${songNum}</div>
                    <div class="songIMG" style="background-image: url(${this.image})"></div>
                    <div class="titleArtistStack">
                        <div class="songTitle">${this.title}</div>
                        <div class="songArtist">${this.artist}</div>
                    </div>
                    
                    <div class="songLen">${this.songLen}</div>
                </div>`

        return html
    }
    returnSongData(){
        return {
            title: this.title,
            artist: this.artist,
            image: this.image,
            uuid: this.uuid,
            audio: this.audio,
            songLen: this.songLen,
            imgBlob: this.blob
        }
    }
    getElment(){
        return document.getElementById(`${this.uuid}`)
    }
    highlight(){
        let elm = document.getElementById(`${this.uuid}`)
        elm.classList.add('playing')
    }
    notHighlight(){
        let elm = document.getElementById(`${this.uuid}`)
        elm.classList.remove('playing')
    }
}

function prettyTime(seconds){
    let min = Math.floor(seconds/60)
    let sec = Math.floor(seconds - min*60)
    if(sec<10){
        sec = `0${sec}`
    }
    return `${min}:${sec}`

}

let queues = {

}

async function renderPlaylists(parent){
    let playlists = await getPlaylists()
    let parentElm = document.querySelector(parent)
    console.log(parentElm)
    parentElm.innerHTML = ''
    for(let i=0 ;i<playlists.length; i++){
        let image = URL.createObjectURL(playlists[i].image)
        let html = `
            <div class="playListCard" id=${playlists[i].uuid}>
                <div class="delete"></div>
                <div class="thumbNail" style="background-image: url(${image})"></div>
                <div class="name">${playlists[i].name}</div>
                <div class="creator">${playlists[i].creator}</div>
            </div>`

        parentElm.insertAdjacentHTML("beforeend", html)
    }
    
}
let playlistView= document.querySelector('.listView')

playlistView.addEventListener('click', async (e)=>{
    let elm = e.target
    console.log(elm)
    let parentElm = elm.parentElement
    if(elm.classList.contains('delete')){
        await deletePlaylist(parentElm.id)
        renderPlaylists('.listView')
    }else if(parentElm.classList.contains('playListCard')){
        let playingView = document.querySelector('.itemView')
        playingView.classList.remove('off')
        playingView.classList.add('on')
        itemViewState = true
        renderSongs(parentElm.id)
    }
})

async function renderSongs(uuid){
    
    if(!playBack){
        let elm = document.querySelector('.queueSide')
        elm.innerHTML = ''
        let songsArr = await getSongs(uuid)
        let playlist = await getPlaylist(uuid)
        let trackElm = document.querySelector('.sideBar')
        console.log(playlist)
        let orderedList = orderSongs(playlist[0].songOrder, songsArr)
        playBack = new playbackManager(trackElm,displayManager,orderedList, elm)
    }else{
        let songsArr = await getSongs(uuid)
        playBack.reset(songsArr)
    }
}

function orderSongs(songOrder, songs){
    let songArr = []
    for(let i=0; i<songOrder.length; i++){
        for(let j=0; j<songs.length; j++){
            if(songs[j].uuid == songOrder[i]){
                songArr.push(songs[j])
            }
        }
    }
    return songArr
}

function displayManager(img, title, artist, blob){
    let cornerImg = document.querySelector('.image')
    cornerImg.style.backgroundImage = `url(${img})`

    let mainImg = document.querySelector('.currentlyPlayingArtFG')
    mainImg.style.backgroundImage = `url(${img})`

    let bgImg = document.querySelector('.currentlyPlayingArt')
    bgImg.style.backgroundImage = `url(${img})`

    let titleElm = document.querySelector('.title')
    titleElm.textContent = title

    let artistElm = document.querySelector('.artist')
    artistElm.textContent = artist

    if("mediaSession" in navigator){
        navigator.mediaSession.metadata = new MediaMetadata({
            title:title,
            artist: artist,
            artWork: [{src:img, sizes:"640x640", type: blob.type}]
        })
    }
}

