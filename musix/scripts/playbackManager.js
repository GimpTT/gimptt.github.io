class playbackManager{
    constructor(trackElms, DisplayupdateFunction, songArr, queueElement){
        this.originOrder = structuredClone(songArr)
        this.trackElms = trackElms
        this.DisplayupdateFunction = DisplayupdateFunction
        this.songArr = songArr
        this.queueElement = queueElement
        this.Queue = new QueueObj(this.songArr, this.queueElement, 1)
        this.playBack 
        this.playbckIndex = 1
        this.shuffle = false
        this.loop = false
        this.shuffleBTN = document.querySelector('.shuffle')
        this.loopBTN = document.querySelector('.loop')
        this.playlistOver = false
        this.shuffleListner()
        this.loopListner()
        this.playCurrentSong()
    }
    playCurrentSong(){
        let songObj = this.Queue.getCurrentSong()
        if(this.playBack){
            this.playBack.reset(songObj.audio)
        }else{
            this.playBack = new PlayBack(songObj.audio, this.trackElms, this.playbckIndex)
        }
        this.DisplayupdateFunction(songObj.image, songObj.title, songObj.artist, songObj.imgBlob)
    }
    songEnd(){
        this.playbckIndex++
        this.Queue.shiftCurrentSong(1)
        if(!this.playlistOver){
            this.playCurrentSong()
        }
    }
    seekFWD(){
        this.playbckIndex++
        this.Queue.shiftCurrentSong(1)
        this.playCurrentSong()
    }
    seekBck(){
        this.playbckIndex++
        this.Queue.shiftCurrentSong(-1)
        this.playCurrentSong()
    }
    reset(newSongArr){
        this.Queue.reset(newSongArr)
        this.songArr = newSongArr
        this.originOrder = newSongArr
        this.playlistOver = false
        this.playCurrentSong()
    }
    playlistEnd(){
        this.playlistOver = true
        if(this.loop){
            this.reset(this.songArr)
        }
    }
    setSong(){
        this.playCurrentSong()
    }
    shuffleToggle(){
        if(!this.shuffle){
            let newArr = yatesShuffle(this.songArr)  
            this.Queue.reset(newArr)
            this.songArr = newArr
            this.playCurrentSong()
            this.shuffleBTN.classList.remove('notActive')
            this.shuffle = true
        }else{
            this.Queue.reset(structuredClone(this.originOrder))
            this.songArr = structuredClone(this.originOrder)
            this.playCurrentSong() 
            this.shuffleBTN.classList.add('notActive')
            this.shuffle = false

        }
    }
    shuffleListner(){
        this.shuffleBTN.addEventListener('click', ()=>{
            playBack.shuffleToggle()
        })
    }
    loopToggle(){
        if(this.loop){
            this.loop = false
            this.loopBTN.classList.add('notActive')
        }else{
            this.loop = true
            this.loopBTN.classList.remove('notActive')
        }
    }
    loopListner(){
        this.loopBTN.addEventListener('click', ()=>{
            console.log("loop clicked")
            playBack.loopToggle()
        })
    }


}


class PlayBack{
    constructor(audioFile, trackElms, index){
        this.audioFile = audioFile
        this.trackElms = trackElms
        this.index = index

        let audioBlob = URL.createObjectURL(this.audioFile)


        this.audioTag = trackElms.querySelector('audio')
        this.audioTag.src = audioBlob
        this.audioTag.play()
        this.trackProgress = trackElms.querySelector('.progress')
        this.dragging = false
        this.playing = true
        this.interval
        this.timeManager()
        this.seekBarDrag()
        this.pauseBTN()
        this.seekBck()
        this.seekFWD()
        this.nativeControls()
    }

    seekBar(time, totalTime){
        this.trackProgress.style.height = `${(time/totalTime)*100}%`
    }

    timeManager(){
        this.interval = setInterval(()=>{
            if(!this.dragging){
                //console.log('intRun', this.index)
                let currentTime = this.audioTag.currentTime
                let duration = this.audioTag.duration
                //console.log(currentTime, duration)
                this.seekBar(currentTime, duration)
                if(this.audioTag.ended){
                   playBack.songEnd()
                }
            }
            

        },100)
    }

    seekBarDrag(){
        let trackBar = document.querySelector('.trackBar')
        let y = 0
        trackBar.addEventListener('pointerdown', (e)=>{
            console.log('POINTER DOWN')
            this.dragging = true
            y = e.clientY
        })
        document.addEventListener('pointermove', (e)=>{
            if(this.dragging){
                y = e.clientY
                let bounding = this.trackProgress.getBoundingClientRect()
                let lowestY = bounding.bottom
                let outSide = this.trackElms.querySelector('.trackBar')
                let boundingB = outSide.getBoundingClientRect()
                let highestY = boundingB.top
                console.log("YS",lowestY,highestY, y)
                if(y>highestY){
                    let newHeight = lowestY - y
                    let newTime = (this.audioTag.duration)*(newHeight/(lowestY-highestY))
                    this.audioTag.currentTime = newTime
                    this.trackProgress.style.height = `${newHeight}px`
                    console.log("NEWS",newHeight, newTime)

                }
            }
        })
        document.addEventListener('pointerup', (e)=>{
            if(this.dragging){
                y = e.clientY
                let bounding = this.trackProgress.getBoundingClientRect()
                let lowestY = bounding.bottom
                let outSide = this.trackElms.querySelector('.trackBar')
                let boundingB = outSide.getBoundingClientRect()
                let highestY = boundingB.top
                console.log(lowestY,highestY, y)
                if(y>highestY){
                    let newHeight = lowestY - y
                    let newTime = (this.audioTag.duration)*(newHeight/(lowestY-highestY))
                    console.log(newHeight, newTime)

                    this.audioTag.currentTime = newTime
                    this.trackProgress.style.height = `${newHeight}px`

                }
                this.dragging=false
                console.log('POINTER UP')
            }
        })
    }
    pauseBTN(){
        let btn
        if(!this.audioTag.paused){
            btn = this.trackElms.querySelector('.pause')
        }else{
            btn = this.trackElms.querySelector('.play')
        }
        btn.addEventListener('click', ()=>{
            if(!this.audioTag.paused){
                let pausebtn = this.trackElms.querySelector('.pause')
                this.audioTag.pause()
                pausebtn.classList.remove('pause')
                pausebtn.classList.add('play')
                navigator.mediaSession.playbackState = "paused";

            }else{
                let pausebtn = this.trackElms.querySelector('.play')
                this.audioTag.play()
                pausebtn.classList.remove('play')
                pausebtn.classList.add('pause')
                navigator.mediaSession.playbackState = "playing";
            }
        })
    }
    seekFWD(){
        let seekBtn = this.trackElms.querySelector('.seekFwd')
        seekBtn.addEventListener('click', ()=>{
            playBack.seekFWD()
        })
    }
    seekBck(){
        let seekBtn = this.trackElms.querySelector('.seekBck')
        seekBtn.addEventListener('click', ()=>{
            playBack.seekBck()
        })
    }
    reset(audio){
        this.audioFile = audio
        let audioBlob = URL.createObjectURL(this.audioFile)
        this.audioTag.src = audioBlob
        this.audioTag.play()
        let elm = this.trackElms.querySelector('.play')
        if(elm){
            elm.classList.remove('play')
            elm.classList.add('pause')
        }
    }
    nativeControls(){
        if("mediaSession" in navigator){
            navigator.mediaSession.playbackState = "playing";

            navigator.mediaSession.setActionHandler("play", () => {
                let pausebtn = this.trackElms.querySelector('.play')
                this.audioTag.play()
                pausebtn.classList.remove('play')
                pausebtn.classList.add('pause')
                navigator.mediaSession.playbackState = "playing";
            });
            navigator.mediaSession.setActionHandler("pause", () => {
                let pausebtn = this.trackElms.querySelector('.pause')
                this.audioTag.pause()
                pausebtn.classList.remove('pause')
                pausebtn.classList.add('play')
                navigator.mediaSession.playbackState = "paused";
            });
            navigator.mediaSession.setActionHandler("previoustrack", () => {
                playBack.seekBck()
            });
            navigator.mediaSession.setActionHandler("nexttrack", () => {
                playBack.seekFWD()
            });
        }
    }
    



}

function yatesShuffle(arr){
    for (let i = arr.length - 1; i > 0; i--){
    
        // Pick a random index from 0 to i inclusive
        let j = Math.floor(Math.random() * (i + 1)); 

        // Swap arr[i] with the element 
        // at random index 
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}