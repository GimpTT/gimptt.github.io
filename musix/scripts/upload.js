import JSZip from "https://esm.sh/jszip";
import { parseBlob } from "https://esm.sh/music-metadata";

let uploadBTN = document.querySelector('.uploadBTN')

let input = document.getElementById('zipFile')

uploadBTN.addEventListener("click", async ()=>{
    input.click();
    if(!uploadBTN.classList.contains('disabled')){
    input.addEventListener('change', async ()=>{
        const file = input.files[0]
        console.log(file)
        if (!file) return;
        let new_zip = new JSZip();
        new_zip.loadAsync(file)
        .then(async (zip)=>{
            // you now have every files contained in the loaded zip
            console.log(zip)
            let songArr = []
            let uuidList = []
            let progressBar = document.querySelector('.uploadProgress')
            let i = 1
            for(const [filename, entry] of Object.entries(zip.files)){

                console.log(filename)
                const MP3Blob = await entry.async("blob");
                let song = await parseBlob(MP3Blob)
                console.log(song)
                console.log(song.common)
                let pic = song.common?.picture[0]
                let activeCoverUrl
                if(pic){
                    activeCoverUrl = new Blob([pic.data], { type: pic.format || "image/jpeg" });
                }
                let uuid = crypto.randomUUID()
                uuidList.push(uuid)
                let metaData = {
                    title: song.common.title,
                    artist: song.common.artist,
                    image: activeCoverUrl,
                    audio: MP3Blob,
                    songLen: prettyTime(song.format.duration),
                    uuid: uuid
                }
                songArr.push(metaData)
                //console.log(Object.entries(zip.files).length)
                progressBar.style.width = `${(i/Object.entries(zip.files).length)*100}%`
                i++
            }
            let uuid = crypto.randomUUID()
            let playlistOBJ = {
                playlist:{
                    name: nameInput.value,
                    creator: creatorInput.value,
                    image: songArr[0].image,
                    uuid: uuid,
                    songOrder: uuidList
                },
                songs:[...songArr]
            }
            await createPlaylist(playlistOBJ)
            let songsArr = await getSongs(uuid)

            let uploadCont = document.querySelector('.resultsHolder')
            uploadCont.innerHTML = ''
            let queue = new QueueObj(songsArr, uploadCont, 0, 'resultsHolder')
            queues.uploadQueue = queue

            let finishBTN = document.querySelector('.finishBTN')
            finishBTN.classList.remove('disabled')
        });
    })
    }
})



//Stuff that prolly Shouldn't Be here
await renderPlaylists('.listView')