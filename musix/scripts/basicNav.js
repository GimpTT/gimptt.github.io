let mainStage = document.querySelector('.mainArea')
let itemView = document.querySelector('.itemView')
let cornerIMG = document.querySelector('.image')
let itemViewState = false


let uploadTogglePage = document.querySelector('.uploadToggle')
let uploadPage = document.querySelector('.upload')

cornerIMG.addEventListener('click', ()=>{
    itemView.classList.remove('on')
    itemView.classList.add('off')
    itemViewState = false

    uploadPage.classList.add('off')
})


uploadTogglePage.addEventListener('click', ()=>{
    uploadPage.classList.toggle('off')
})


let nameInput = document.getElementById('name')
let creatorInput = document.getElementById('creator')
let upldBtn = document.querySelector('.uploadBTN')

nameInput.addEventListener('input', ()=>{
    console.log('nameInput')
    if((nameInput.value.length>0) && (creatorInput.value.length>0)){
        upldBtn.classList.remove('disabled')
    }else{
        upldBtn.classList.add('disabled')
    }
})
creatorInput.addEventListener('input', ()=>{
    if((nameInput.value.length>0) && (creatorInput.value.length>0)){
        upldBtn.classList.remove('disabled')
    }else{
        upldBtn.classList.add('disabled')
    }
})

let finsihedBTN = document.querySelector('.finishBTN')
finsihedBTN.addEventListener('click', async ()=>{
    if(!finsihedBTN.classList.contains('disabled')){
        nameInput.value = ''
        creatorInput.value = ''
        upldBtn.classList.add('disabled')

        let progressBar = document.querySelector('.uploadProgress')
        progressBar.style.width = '0%'

        let resultsHolder = document.querySelector('.resultsHolder')
        resultsHolder.innerHTML = ''

        uploadPage.classList.toggle('off')

        await renderPlaylists('.listView')

    }
})

let queueBTN = document.querySelector('.queue')
queueBTN.addEventListener('click', ()=>{
    if(!itemViewState){
        itemView.classList.remove('off')
        itemView.classList.add('on')
        itemViewState = true
    }else{
        itemView.classList.remove('on')
        itemView.classList.add('off')
        itemViewState = false
    }
    
})
