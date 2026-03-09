#!/bin/bash

export PATH=$PATH:/usr/lib/node_modules/.bin
nohup openclaw gateway run --port 5000 > /app/work/logs/bypass/dev.log 2>&1 &