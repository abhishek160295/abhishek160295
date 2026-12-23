# bash sheet.sh <outprefix> [phase]  -> contact sheets of every shot
F=($(node shots.mjs frames ${2:-.7})); n=${#F[@]}; D=$(mktemp -d); for k in 0 1 2 3; do node render.mjs still $D .25 $(for ((i=k;i<n;i+=4)); do echo ${F[i]}; done) & done; wait
ls $D | wc -l; ffmpeg -y -v error -pattern_type glob -i "$D/f*.jpg" -vf "tile=4x9" $1%d.jpg; rm -r $D
