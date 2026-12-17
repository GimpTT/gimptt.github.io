let songDB = new Dexie("songDB")

songDB.version(1).stores({
    song:`
    uuid,
    title,
    artist,
    image,
    songLen,
    audio,
    playlist`,
    playlist:`
    name,
    creator,
    image,
    uuid,
    songOrder`
})

let playlistOBJExample = {
    playlist:{
        name:'name',
        creator: 'creator',
        image: 'blob',
        uuid: 'uuid',
        songOrder: 'array'
    },
    songs:[
        {
            uuid: 'uuid',
            title:'title',
            artist: 'artist',
            image: 'imageBlob',
            songLen: 'songLen',
            audio: 'audioBlob',
            playlist: 'playlistUUID'
        }
    ]
}

async function createPlaylist(playlistOBJ){
    await songDB.playlist.put({
        name: playlistOBJ.playlist.name,
        creator: playlistOBJ.playlist.creator,
        image: playlistOBJ.playlist.image,
        uuid: playlistOBJ.playlist.uuid,
        songOrder: playlistOBJ.playlist.songOrder
    })
    for(let i=0; i<playlistOBJ.songs.length; i++){
        await songDB.song.put({
            uuid: playlistOBJ.songs[i].uuid,
            title: playlistOBJ.songs[i].title,
            artist: playlistOBJ.songs[i].artist,
            image: playlistOBJ.songs[i].image,
            songLen: playlistOBJ.songs[i].songLen,
            audio: playlistOBJ.songs[i].audio,
            playlist: playlistOBJ.playlist.uuid
        })
    }
    //onsole.log(await songDB.playlist.toArray())
    //console.log(await songDB.song.toArray())
}
async function getSongs(playlistUUID) {
    return await songDB.song.where('playlist').equals(playlistUUID).toArray()
}

async function getPlaylists() {
    return await songDB.playlist.toArray()
}

async function getPlaylist(uuid) {
    return await songDB.playlist.where('uuid').equals(uuid).toArray()
    
}
async function deletePlaylist(uuid) {
    await songDB.playlist.where('uuid').equals(uuid).delete()
    await songDB.song.where('playlist').equals(uuid).delete()
}